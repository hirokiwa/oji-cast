import type { ApiResult } from '../types/domain'

export type RequestLog = {
  requestId: string
  idempotencyKey: string | null
  textHash: string | null
  result: ApiResult
  intentUrlBuilt: boolean
  sessionUsed: boolean
  sessionUpdated: boolean
  postHistorySaved: boolean
  durationMilliseconds: number
}

export const createRequestId = (): string => crypto.randomUUID()

export const logRequestResult = (requestLog: RequestLog): void => {
  console.log(JSON.stringify(requestLog))
}
