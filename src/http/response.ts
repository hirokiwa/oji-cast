import type { ApiReason, ApiResult, ApiStatus, ApiStep } from '../types/domain'

export const createResult = (
  status: ApiStatus,
  step: ApiStep,
  reason: ApiReason | null,
  postUrl: string | null = null,
): ApiResult => ({
  status,
  step,
  postUrl,
  reason,
})

export const getHttpStatus = (result: ApiResult): number =>
  ({
    success: 200,
    duplicate: 200,
    validation_error: 400,
    unauthorized: 401,
    need_manual_login: 409,
    login_failed: 409,
    ui_error: 502,
    timeout: 504,
    unknown_error: 500,
  })[result.status]
