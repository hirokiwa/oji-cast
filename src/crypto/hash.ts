import { bytesToBase64, textToArrayBuffer } from './encoding'

export const createSha256Hash = async (text: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', textToArrayBuffer(text))
  return bytesToBase64(new Uint8Array(digest))
}
