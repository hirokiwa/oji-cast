import { createResult } from '../http/response'
import type { ApiResult, PostRequestBody } from '../types/domain'

const maxPostTextLength = 280

export const normalizeDryRun = (dryRun: unknown): boolean => dryRun === true

export const parsePostRequestBody = (body: unknown): PostRequestBody | ApiResult => {
  const requestBody = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
  const text = requestBody.text
  const idempotencyKey = requestBody.idempotencyKey

  if (typeof text !== 'string' || text.trim() === '') {
    return createResult('validation_error', 'validation', 'text_required')
  }

  if (typeof idempotencyKey !== 'string' || idempotencyKey.trim() === '') {
    return createResult('validation_error', 'validation', 'idempotency_key_required')
  }

  if (text.length > maxPostTextLength) {
    return createResult('validation_error', 'validation', 'text_too_long')
  }

  return {
    text,
    idempotencyKey,
    dryRun: normalizeDryRun(requestBody.dryRun),
  }
}

export const isApiResult = (value: PostRequestBody | ApiResult): value is ApiResult =>
  'status' in value
