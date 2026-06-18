import { encryptStorageState } from '../crypto/session'
import { getJson, putJson } from './json'
import { sessionCurrentKey, sessionMetaKey, sessionPreviousKey } from './keys'
import type { BrowserRunResult, SerializableStorageState, SessionMeta, SessionRecord } from '../types/domain'

export const loadEncryptedSession = async (kv: KVNamespace): Promise<SessionRecord | null> =>
  getJson<SessionRecord>(kv, sessionCurrentKey)

export const shouldSaveSession = (browserResult: BrowserRunResult): boolean =>
  browserResult.updatedStorageState !== null &&
  browserResult.status === 'success' &&
  browserResult.updatedStorageState.cookies.length > 0

export const saveSession = async (
  kv: KVNamespace,
  storageState: SerializableStorageState,
  encryptionKey: string,
  now: string,
): Promise<void> => {
  const currentSession = await loadEncryptedSession(kv)
  const encryptedStorageState = await encryptStorageState(storageState, encryptionKey)
  const nextSession: SessionRecord = {
    encryptedStorageState,
    updatedAt: now,
  }
  const nextMeta: SessionMeta = {
    lastUpdatedAt: now,
    lastCheckStatus: 'ok',
    lastLoginAttemptAt: now,
    lastLoginResult: 'success',
  }

  await Promise.all([
    currentSession === null ? Promise.resolve() : putJson(kv, sessionPreviousKey, currentSession),
    putJson(kv, sessionCurrentKey, nextSession),
    putJson(kv, sessionMetaKey, nextMeta),
  ])
}
