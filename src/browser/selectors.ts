export const loginIdentifierSelectors = [
  'input[autocomplete="username"]',
  'input[name="text"]',
  'input[type="text"]',
]

export const loginPasswordSelectors = [
  'input[name="password"]',
  'input[type="password"]',
]

export const composeSelectors = [
  '[data-testid="tweetTextarea_0"]',
  '[role="textbox"][contenteditable="true"]',
  '[aria-label*="Post text"]',
]

export const postButtonSelectors = [
  '[data-testid="tweetButton"]',
  '[data-testid="tweetButtonInline"]',
  'div[role="button"][data-testid*="tweetButton"]',
]
