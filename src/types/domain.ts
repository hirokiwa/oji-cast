import type { BrowserWorker, Cookie } from '@cloudflare/playwright'

export type Env = {
  API_BEARER_TOKEN: string
  SESSION_ENCRYPTION_KEY: string
  X_LOGIN_IDENTIFIER: string
  X_LOGIN_PASSWORD: string
  X_LOGIN_SECONDARY_IDENTIFIER?: string
  X_KV: KVNamespace
  BROWSER: BrowserWorker
}

export type ApiStatus =
  | 'success'
  | 'duplicate'
  | 'validation_error'
  | 'unauthorized'
  | 'need_manual_login'
  | 'login_failed'
  | 'ui_error'
  | 'timeout'
  | 'unknown_error'

export type ApiStep =
  | 'auth'
  | 'validation'
  | 'idempotency_check'
  | 'build_intent_url'
  | 'load_session'
  | 'restore_session'
  | 'open_intent_url'
  | 'check_login'
  | 'auto_login'
  | 'reopen_intent_url'
  | 'verify_compose'
  | 'verify_text'
  | 'click_post'
  | 'verify_posted'
  | 'save_session'
  | 'save_post_history'
  | 'done'

export type ApiReason =
  | 'invalid_bearer_token'
  | 'text_required'
  | 'idempotency_key_required'
  | 'text_too_long'
  | 'intent_url_too_long'
  | 'already_posted'
  | 'session_not_found'
  | 'login_required'
  | 'invalid_credentials'
  | 'two_factor_required'
  | 'captcha_required'
  | 'email_verification_required'
  | 'phone_verification_required'
  | 'suspicious_login'
  | 'account_locked'
  | 'password_change_required'
  | 'login_form_not_found'
  | 'login_timeout'
  | 'intent_page_not_opened'
  | 'compose_not_found'
  | 'text_not_reflected'
  | 'post_button_not_found'
  | 'post_button_disabled'
  | 'post_submit_timeout'
  | 'posted_not_verified'
  | 'browser_run_failed'
  | 'dry_run_passed'
  | 'unknown'

export type ApiResult = {
  status: ApiStatus
  step: ApiStep
  postUrl: string | null
  reason: ApiReason | null
}

export type PostRequestBody = {
  text: string
  idempotencyKey: string
  dryRun: boolean
}

export type StorageOrigin = {
  origin: string
  localStorage: Array<{
    name: string
    value: string
  }>
}

export type StorageState = {
  cookies: Cookie[]
  origins: StorageOrigin[]
}

export type SerializableStorageState = {
  cookies: Cookie[]
  origins: StorageOrigin[]
}

export type SessionRecord = {
  encryptedStorageState: string
  updatedAt: string
}

export type SessionMeta = {
  lastUpdatedAt: string
  lastCheckStatus: 'ok' | 'failed'
  lastLoginAttemptAt: string | null
  lastLoginResult: 'success' | 'failed' | 'manual_required' | null
}

export type PostHistoryRecord = {
  status: 'success'
  textHash: string
  postUrl: string | null
  postedAt: string
}

export type BrowserRunPayload = {
  text: string
  intentUrl: string
  dryRun: boolean
  storageState: SerializableStorageState | null
  credentials: {
    identifier: string
    password: string
    secondaryIdentifier: string | null
  }
}

export type BrowserRunResult = ApiResult & {
  updatedStorageState: SerializableStorageState | null
}
