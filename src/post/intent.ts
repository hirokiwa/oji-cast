import { createResult } from '../http/response'
import type { ApiResult } from '../types/domain'

const maxIntentUrlLength = 2048

export const buildIntentUrl = (text: string): string | ApiResult => {
  const encodedText = encodeURIComponent(text)
  const intentUrl = `https://x.com/intent/post?text=${encodedText}`

  return intentUrl.length > maxIntentUrlLength
    ? createResult('validation_error', 'build_intent_url', 'intent_url_too_long')
    : intentUrl
}

export const isIntentUrl = (value: string | ApiResult): value is string =>
  typeof value === 'string'
