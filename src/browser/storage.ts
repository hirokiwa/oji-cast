import type { BrowserContext } from '@cloudflare/playwright'
import type { SerializableStorageState } from '../types/domain'

export const buildContextOptions = (
  storageState: SerializableStorageState | null,
): { storageState?: SerializableStorageState } =>
  storageState === null ? {} : { storageState }

export const collectStorageState = async (context: BrowserContext): Promise<SerializableStorageState> =>
  context.storageState()
