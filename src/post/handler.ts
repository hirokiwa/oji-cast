import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { decryptStorageState } from '../crypto/session'
import { createSha256Hash } from '../crypto/hash'
import { validateBearerToken } from '../http/auth'
import { createResult, getHttpStatus } from '../http/response'
import { getPostHistory, savePostHistory } from '../kv/postHistory'
import { loadEncryptedSession, saveSession, shouldSaveSession } from '../kv/sessionStore'
import { runBrowserPost } from '../browser/run'
import { buildIntentUrl, isIntentUrl } from './intent'
import { isApiResult, parsePostRequestBody } from './validation'
import { createRequestId, logRequestResult } from '../utils/log'
import { getIsoNow } from '../utils/time'
import type { ApiResult, Env, PostHistoryRecord } from '../types/domain'

type AppContext = Context<{ Bindings: Env }>

const jsonResponse = (context: AppContext, result: ApiResult): Response =>
  context.json(result, getHttpStatus(result) as ContentfulStatusCode)

const parseJsonBody = async (context: AppContext): Promise<unknown> => {
  try {
    return await context.req.json()
  } catch {
    return {}
  }
}

export const handlePostRequest = async (context: AppContext): Promise<Response> => {
  const startedAt = Date.now()
  const requestId = createRequestId()
  const authResult = validateBearerToken(context.req.header('Authorization') ?? null, context.env.API_BEARER_TOKEN)

  if (authResult !== null) {
    logRequestResult({
      requestId,
      idempotencyKey: null,
      textHash: null,
      result: authResult,
      intentUrlBuilt: false,
      sessionUsed: false,
      sessionUpdated: false,
      postHistorySaved: false,
      durationMilliseconds: Date.now() - startedAt,
    })
    return jsonResponse(context, authResult)
  }

  const parsedBody = parsePostRequestBody(await parseJsonBody(context))
  if (isApiResult(parsedBody)) {
    logRequestResult({
      requestId,
      idempotencyKey: null,
      textHash: null,
      result: parsedBody,
      intentUrlBuilt: false,
      sessionUsed: false,
      sessionUpdated: false,
      postHistorySaved: false,
      durationMilliseconds: Date.now() - startedAt,
    })
    return jsonResponse(context, parsedBody)
  }

  const textHash = await createSha256Hash(parsedBody.text)
  const existingPostHistory = await getPostHistory(context.env.X_KV, parsedBody.idempotencyKey)
  if (existingPostHistory?.status === 'success') {
    const result = createResult('duplicate', 'idempotency_check', 'already_posted', existingPostHistory.postUrl)
    logRequestResult({
      requestId,
      idempotencyKey: parsedBody.idempotencyKey,
      textHash,
      result,
      intentUrlBuilt: false,
      sessionUsed: false,
      sessionUpdated: false,
      postHistorySaved: false,
      durationMilliseconds: Date.now() - startedAt,
    })
    return jsonResponse(context, result)
  }

  const intentUrl = buildIntentUrl(parsedBody.text)
  if (!isIntentUrl(intentUrl)) {
    logRequestResult({
      requestId,
      idempotencyKey: parsedBody.idempotencyKey,
      textHash,
      result: intentUrl,
      intentUrlBuilt: false,
      sessionUsed: false,
      sessionUpdated: false,
      postHistorySaved: false,
      durationMilliseconds: Date.now() - startedAt,
    })
    return jsonResponse(context, intentUrl)
  }

  const encryptedSession = await loadEncryptedSession(context.env.X_KV)
  const storageState =
    encryptedSession === null
      ? null
      : await decryptStorageState(encryptedSession.encryptedStorageState, context.env.SESSION_ENCRYPTION_KEY)
  const browserResult = await runBrowserPost(
    {
      text: parsedBody.text,
      intentUrl,
      dryRun: parsedBody.dryRun,
      storageState,
      credentials: {
        identifier: context.env.X_LOGIN_IDENTIFIER,
        password: context.env.X_LOGIN_PASSWORD,
        secondaryIdentifier: context.env.X_LOGIN_SECONDARY_IDENTIFIER ?? null,
      },
    },
    context.env.BROWSER,
  )
  const sessionShouldBeSaved = shouldSaveSession(browserResult)
  const sessionSaved =
    sessionShouldBeSaved && browserResult.updatedStorageState !== null
      ? await saveSession(context.env.X_KV, browserResult.updatedStorageState, context.env.SESSION_ENCRYPTION_KEY, getIsoNow()).then(() => true)
      : false
  const postHistoryShouldBeSaved = browserResult.status === 'success' && parsedBody.dryRun === false
  const postHistory: PostHistoryRecord = {
    status: 'success',
    textHash,
    postUrl: browserResult.postUrl,
    postedAt: getIsoNow(),
  }
  const postHistorySaved = postHistoryShouldBeSaved
    ? await savePostHistory(context.env.X_KV, parsedBody.idempotencyKey, postHistory).then(() => true)
    : false
  const result: ApiResult = {
    status: browserResult.status,
    step: browserResult.step,
    reason: browserResult.reason,
    postUrl: browserResult.postUrl,
  }

  logRequestResult({
    requestId,
    idempotencyKey: parsedBody.idempotencyKey,
    textHash,
    result,
    intentUrlBuilt: true,
    sessionUsed: storageState !== null,
    sessionUpdated: sessionSaved,
    postHistorySaved,
    durationMilliseconds: Date.now() - startedAt,
  })

  return jsonResponse(context, result)
}
