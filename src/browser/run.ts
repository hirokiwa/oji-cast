import { launch } from '@cloudflare/playwright'
import type { BrowserWorker } from '@cloudflare/playwright'
import { createResult } from '../http/response'
import type { ApiResult, BrowserRunPayload, BrowserRunResult } from '../types/domain'
import { verifyCompose, verifyPostButton, verifyPosted, verifyText } from './compose'
import { isLoginPage, performAutoLogin } from './login'
import { buildContextOptions, collectStorageState } from './storage'

const toBrowserRunResult = (
  result: ApiResult,
  updatedStorageState: BrowserRunResult['updatedStorageState'] = null,
): BrowserRunResult => ({
  ...result,
  updatedStorageState,
})

const isApiResult = <Value>(value: Value | ApiResult): value is ApiResult =>
  typeof value === 'object' && value !== null && 'status' in value

export const runBrowserPost = async (
  payload: BrowserRunPayload,
  browserBinding: BrowserWorker,
): Promise<BrowserRunResult> => {
  try {
    const browser = await launch(browserBinding)
    const context = await browser.newContext(buildContextOptions(payload.storageState))
    const page = await context.newPage()

    await page.goto(payload.intentUrl, { waitUntil: 'networkidle', timeout: 30000 })

    const loginRequired = await isLoginPage(page)
    const loginResult = loginRequired ? await performAutoLogin(page, payload) : null
    if (loginResult !== null) {
      await browser.close()
      return toBrowserRunResult(loginResult)
    }

    if (loginRequired) {
      await page.goto(payload.intentUrl, { waitUntil: 'networkidle', timeout: 30000 })
    }

    const composeResult = await verifyCompose(page)
    if (composeResult !== null) {
      await browser.close()
      return toBrowserRunResult(composeResult)
    }

    const textResult = await verifyText(page, payload.text)
    if (textResult !== null) {
      await browser.close()
      return toBrowserRunResult(textResult)
    }

    const postButton = await verifyPostButton(page)
    if (isApiResult(postButton)) {
      await browser.close()
      return toBrowserRunResult(postButton)
    }

    if (payload.dryRun) {
      const updatedStorageState = await collectStorageState(context)
      await browser.close()
      return toBrowserRunResult(createResult('success', 'done', 'dry_run_passed'), updatedStorageState)
    }

    await postButton.click()
    const postedResult = await verifyPosted(page)
    const updatedStorageState = await collectStorageState(context)
    await browser.close()

    return isApiResult(postedResult)
      ? toBrowserRunResult(postedResult, updatedStorageState)
      : toBrowserRunResult(createResult('success', 'done', null, postedResult === '' ? null : postedResult), updatedStorageState)
  } catch {
    return toBrowserRunResult(createResult('unknown_error', 'open_intent_url', 'browser_run_failed'))
  }
}
