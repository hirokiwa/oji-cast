import { base64ToBytes, bytesToArrayBuffer, bytesToBase64, bytesToText, textToArrayBuffer } from './encoding'
import type { SerializableStorageState } from '../types/domain'

const algorithmName = 'AES-GCM'
const initializationVectorLength = 12

const buildKeyMaterial = async (secret: string): Promise<ArrayBuffer> =>
  crypto.subtle.digest('SHA-256', textToArrayBuffer(secret))

const importEncryptionKey = async (secret: string): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', await buildKeyMaterial(secret), algorithmName, false, ['encrypt', 'decrypt'])

export const encryptStorageState = async (
  storageState: SerializableStorageState,
  secret: string,
): Promise<string> => {
  const initializationVector = crypto.getRandomValues(new Uint8Array(initializationVectorLength))
  const key = await importEncryptionKey(secret)
  const encrypted = await crypto.subtle.encrypt(
    { name: algorithmName, iv: initializationVector },
    key,
    textToArrayBuffer(JSON.stringify(storageState)),
  )
  const payload = new Uint8Array([...initializationVector, ...new Uint8Array(encrypted)])

  return bytesToBase64(payload)
}

export const decryptStorageState = async (
  encryptedStorageState: string,
  secret: string,
): Promise<SerializableStorageState | null> => {
  const payload = base64ToBytes(encryptedStorageState)
  const initializationVector = payload.slice(0, initializationVectorLength)
  const encrypted = payload.slice(initializationVectorLength)
  const key = await importEncryptionKey(secret)
  const decrypted = await crypto.subtle.decrypt(
    { name: algorithmName, iv: initializationVector },
    key,
    bytesToArrayBuffer(encrypted),
  )
  const storageState = JSON.parse(bytesToText(new Uint8Array(decrypted))) as SerializableStorageState

  return isValidStorageState(storageState) ? storageState : null
}

export const isValidStorageState = (storageState: unknown): storageState is SerializableStorageState => {
  const candidate = storageState as SerializableStorageState
  return (
    typeof storageState === 'object' &&
    storageState !== null &&
    Array.isArray(candidate.cookies) &&
    Array.isArray(candidate.origins)
  )
}
