export const sessionCurrentKey = 'x:session:current'
export const sessionPreviousKey = 'x:session:previous'
export const sessionMetaKey = 'x:session:meta'

export const buildPostHistoryKey = (idempotencyKey: string): string =>
  `x:post:${idempotencyKey}`
