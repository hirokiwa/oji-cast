import type { Locator, Page } from '@cloudflare/playwright'

const isLocatorVisible = async (locator: Locator): Promise<boolean> => {
  try {
    return await locator.isVisible({ timeout: 1000 })
  } catch {
    return false
  }
}

export const findFirstVisibleSelector = async (
  page: Page,
  selectors: string[],
): Promise<string | null> => {
  const matches = await Promise.all(
    selectors.map(async (selector) => {
      const visible = await isLocatorVisible(page.locator(selector).first())
      return visible ? selector : null
    }),
  )

  return matches.find((selector) => selector !== null) ?? null
}

export const getFirstVisibleLocator = async (
  page: Page,
  selectors: string[],
): Promise<Locator | null> => {
  const selector = await findFirstVisibleSelector(page, selectors)
  return selector === null ? null : page.locator(selector).first()
}

export const safeClick = async (page: Page, selector: string): Promise<boolean> => {
  const locator = page.locator(selector).first()
  const isVisible = await isLocatorVisible(locator)

  if (isVisible === false) {
    return false
  }

  await locator.click()
  return true
}

export const safeType = async (page: Page, selector: string, value: string): Promise<boolean> => {
  const locator = page.locator(selector).first()
  const isVisible = await isLocatorVisible(locator)

  if (isVisible === false) {
    return false
  }

  await locator.fill(value)
  return true
}

export const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
