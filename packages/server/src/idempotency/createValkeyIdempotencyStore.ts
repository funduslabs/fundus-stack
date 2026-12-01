import type { IdempotencyRecord } from "../interfaces/IdempotencyRecord.ts";
import type { IdempotencyStore } from "../interfaces/IdempotencyStore.ts";
import type { IdempotencyValkey } from "../interfaces/IdempotencyValkey.ts";

/** Prefix of the Valkey keys of `Idempotency-Key` records; the scoped key follows. */
const KEY_PREFIX = "fundus:idempotency:";

/** How often `claim` tries again when the record it found expired meanwhile. */
const CLAIM_ATTEMPTS = 3;

/**
 * Creates an `IdempotencyStore` in Valkey, shared by every replica: a
 * record is a JSON string that expires at its `expiresAt`, and `claim`
 * stores it with `SET … NX`, so only one replica runs the first request.
 */
export function createValkeyIdempotencyStore(valkey: IdempotencyValkey): IdempotencyStore {
  return {
    claim: async (key, record) => {
      for (let attempt = 0; attempt < CLAIM_ATTEMPTS; attempt++) {
        const stored = await valkey.set(
          `${KEY_PREFIX}${key}`,
          JSON.stringify(record),
          "PXAT",
          record.expiresAt,
          "NX",
        );
        if (stored === "OK") return undefined;
        const current = await valkey.get(`${KEY_PREFIX}${key}`);
        if (current !== null) return JSON.parse(current) as IdempotencyRecord;
      }
      throw new Error("The Idempotency-Key could not be claimed.");
    },
    save: async (key, record) => {
      await valkey.set(`${KEY_PREFIX}${key}`, JSON.stringify(record), "PXAT", record.expiresAt);
    },
    remove: async (key) => {
      await valkey.del(`${KEY_PREFIX}${key}`);
    },
  };
}
