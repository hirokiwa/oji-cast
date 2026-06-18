import { buildPostHistoryKey } from './keys'
import { getJson, putJson } from './json'
import type { PostHistoryRecord } from '../types/domain'

export const getPostHistory = async (
  kv: KVNamespace,
  idempotencyKey: string,
): Promise<PostHistoryRecord | null> =>
  getJson<PostHistoryRecord>(kv, buildPostHistoryKey(idempotencyKey))

export const savePostHistory = async (
  kv: KVNamespace,
  idempotencyKey: string,
  postHistory: PostHistoryRecord,
): Promise<void> =>
  putJson(kv, buildPostHistoryKey(idempotencyKey), postHistory)
