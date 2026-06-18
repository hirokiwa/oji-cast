import type { Locator, Page } from '@cloudflare/playwright'
import { createResult } from '../http/response'
import type { ApiResult } from '../types/domain'
import { getFirstVisibleLocator, wait } from './page'
import { composeSelectors, postButtonSelectors } from './selectors'

const normalizeText = (text: string): string => text.replace(/\s+/g, ' ').trim()

const getLocatorText = async (locator: Locator): Promise<string> =>
  locator.textContent().then((text) => text ?? '')

export const verifyCompose = async (page: Page): Promise<ApiResult | null> => {
  const composeElement = await getFirstVisibleLocator(page, composeSelectors)
  const buttonElement = await getFirstVisibleLocator(page, postButtonSelectors)

  return composeElement !== null && buttonElement !== null
    ? null
    : createResult('ui_error', 'verify_compose', 'compose_not_found')
}

export const verifyText = async (page: Page, expectedText: string): Promise<ApiResult | null> => {
  const composeElement = await getFirstVisibleLocator(page, composeSelectors)
  const actualText = composeElement === null ? '' : await getLocatorText(composeElement)
  const normalizedExpectedText = normalizeText(expectedText)
  const normalizedActualText = normalizeText(actualText)
  const expectedPrefix = normalizedExpectedText.slice(0, 20)
  const expectedSuffix = normalizedExpectedText.slice(-20)
  const reflected =
    normalizedActualText === normalizedExpectedText ||
    (normalizedActualText.includes(expectedPrefix) && normalizedActualText.includes(expectedSuffix))

  return reflected ? null : createResult('ui_error', 'verify_text', 'text_not_reflected')
}

export const verifyPostButton = async (page: Page): Promise<Locator | ApiResult> => {
  const buttonElement = await getFirstVisibleLocator(page, postButtonSelectors)
  const disabled = buttonElement === null ? true : await buttonElement.evaluate((node) =>
    node.getAttribute('aria-disabled') === 'true' || node.hasAttribute('disabled'),
  )

  if (buttonElement === null) {
    return createResult('ui_error', 'click_post', 'post_button_not_found')
  }

  return disabled ? createResult('ui_error', 'click_post', 'post_button_disabled') : buttonElement
}

export const verifyPosted = async (page: Page): Promise<string | ApiResult> => {
  await wait(5000)

  const currentUrl = page.url()
  const composeElement = await getFirstVisibleLocator(page, composeSelectors)
  const composeText = composeElement === null ? '' : await getLocatorText(composeElement)
  const successfulUrl = /x\.com\/[^/]+\/status\/\d+/.test(currentUrl)
  const composeCleared = composeElement === null || normalizeText(composeText) === ''

  if (successfulUrl) {
    return currentUrl
  }

  return composeCleared ? '' : createResult('ui_error', 'verify_posted', 'posted_not_verified')
}
