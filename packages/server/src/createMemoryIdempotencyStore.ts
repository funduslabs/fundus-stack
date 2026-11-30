import type { IdempotencyRecord } from "./interfaces/IdempotencyRecord.ts";
import type { IdempotencyStore } from "./interfaces/IdempotencyStore.ts";

/**
 * Creates an `IdempotencyStore` that keeps records in the memory of this
 * process. Good for one instance; the database-backed store replaces it.
 */
export function createMemoryIdempotencyStore(): IdempotencyStore {
  const records = new Map<string, IdempotencyRecord>();
  return {
    find: async (key) => {
      const record = records.get(key);
      if (record && record.expiresAt <= Date.now()) {
        records.delete(key);
        return undefined;
      }
      return record;
    },
    save: async (key, record) => {
      records.set(key, record);
    },
    remove: async (key) => {
      records.delete(key);
    },
  };
}
