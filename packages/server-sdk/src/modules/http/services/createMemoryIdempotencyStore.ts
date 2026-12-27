import { ok } from "@fundusstack/platform-sdk/core";
import type { IIdempotencyRecord } from "../interfaces/IIdempotencyRecord.ts";
import type { IIdempotencyStore } from "../interfaces/IIdempotencyStore.ts";

/**
 * Creates an `IdempotencyStore` that keeps records in the memory of this
 * process. Good for one instance; replicas share a store such as Valkey.
 *
 * @returns The store, empty.
 */
export function createMemoryIdempotencyStore(): IIdempotencyStore {
  const records = new Map<string, IIdempotencyRecord>();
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
