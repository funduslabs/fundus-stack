import { ok } from "@fundusstack/core";
import type { IdempotencyRecord } from "../interfaces/IdempotencyRecord.ts";
import type { IdempotencyStore } from "../interfaces/IdempotencyStore.ts";

/**
 * Creates an `IdempotencyStore` that keeps records in the memory of this
 * process. Good for one instance; replicas share a store such as Valkey.
 */
export function createMemoryIdempotencyStore(): IdempotencyStore {
  const records = new Map<string, IdempotencyRecord>();
  return {
    claim: async (key, record) => {
      const current = records.get(key);
      if (current !== undefined && current.expiresAt > Date.now()) return ok(current);
      records.set(key, record);
      return ok(undefined);
    },
    save: async (key, record) => {
      records.set(key, record);
    },
    remove: async (key) => {
      records.delete(key);
    },
  };
}
