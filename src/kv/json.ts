export const getJson = async <Value>(kv: KVNamespace, key: string): Promise<Value | null> => {
  const value = await kv.get(key)
  return value === null ? null : (JSON.parse(value) as Value)
}

export const putJson = async <Value>(kv: KVNamespace, key: string, value: Value): Promise<void> =>
  kv.put(key, JSON.stringify(value))
