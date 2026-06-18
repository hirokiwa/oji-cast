import { createResult } from './response'
import type { ApiResult } from '../types/domain'

export const extractBearerToken = (authorizationHeader: string | null): string | null => {
  const prefix = 'Bearer '
  return authorizationHeader?.startsWith(prefix) === true ? authorizationHeader.slice(prefix.length) : null
}

export const validateBearerToken = (
  authorizationHeader: string | null,
  expectedToken: string,
): ApiResult | null =>
  extractBearerToken(authorizationHeader) === expectedToken
    ? null
    : createResult('unauthorized', 'auth', 'invalid_bearer_token')
