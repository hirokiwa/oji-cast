import type { Page } from '@cloudflare/playwright'
import { createResult } from '../http/response'
import type { ApiResult, BrowserRunPayload } from '../types/domain'
import { findFirstVisibleSelector, safeType, wait } from './page'
import { loginIdentifierSelectors, loginPasswordSelectors } from './selectors'

const manualChallengeChecks = [
  { reason: 'two_factor_required', patterns: ['verification code', '認証コード', '2FA'] },
  { reason: 'captcha_required', patterns: ['captcha', 'CAPTCHA'] },
  { reason: 'email_verification_required', patterns: ['email verification', 'メール認証'] },
  { reason: 'phone_verification_required', patterns: ['phone', '電話番号'] },
  { reason: 'suspicious_login', patterns: ['suspicious', '不審'] },
  { reason: 'account_locked', patterns: ['locked', 'ロック'] },
  { reason: 'password_change_required', patterns: ['change your password', 'パスワードを変更'] },
] as const

const getPageText = async (page: Page): Promise<string> =>
  page.evaluate(() => document.body.innerText)

export const isLoginPage = async (page: Page): Promise<boolean> => {
  const url = page.url()
  const identifierSelector = await findFirstVisibleSelector(page, loginIdentifierSelectors)
  const passwordSelector = await findFirstVisibleSelector(page, loginPasswordSelectors)

  return url.includes('/i/flow/login') || identifierSelector !== null || passwordSelector !== null
}

export const detectManualLoginReason = async (page: Page): Promise<ApiResult | null> => {
  const pageText = await getPageText(page)
  const challenge = manualChallengeChecks.find(({ patterns }) =>
    patterns.some((pattern) => pageText.toLowerCase().includes(pattern.toLowerCase())),
  )

  return challenge === undefined
    ? null
    : createResult('need_manual_login', 'auto_login', challenge.reason)
}

export const performAutoLogin = async (
  page: Page,
  payload: BrowserRunPayload,
): Promise<ApiResult | null> => {
  await page.goto('https://x.com/i/flow/login', { waitUntil: 'networkidle', timeout: 30000 })

  const identifierSelector = await findFirstVisibleSelector(page, loginIdentifierSelectors)
  if (identifierSelector === null) {
    return createResult('need_manual_login', 'auto_login', 'login_form_not_found')
  }

  await safeType(page, identifierSelector, payload.credentials.identifier)
  await page.keyboard.press('Enter')
  await wait(1500)

  const manualReason = await detectManualLoginReason(page)
  if (manualReason !== null) {
    return manualReason
  }

  const secondarySelector = await findFirstVisibleSelector(page, loginIdentifierSelectors)
  const secondaryIdentifier = payload.credentials.secondaryIdentifier
  if (secondarySelector !== null && secondaryIdentifier !== null) {
    await safeType(page, secondarySelector, secondaryIdentifier)
    await page.keyboard.press('Enter')
    await wait(1500)
  }

  const passwordSelector = await findFirstVisibleSelector(page, loginPasswordSelectors)
  if (passwordSelector === null) {
    return createResult('need_manual_login', 'auto_login', 'login_form_not_found')
  }

  await safeType(page, passwordSelector, payload.credentials.password)
  await page.keyboard.press('Enter')
  await wait(5000)

  const postLoginManualReason = await detectManualLoginReason(page)
  if (postLoginManualReason !== null) {
    return postLoginManualReason
  }

  return await isLoginPage(page) ? createResult('login_failed', 'auto_login', 'invalid_credentials') : null
}
