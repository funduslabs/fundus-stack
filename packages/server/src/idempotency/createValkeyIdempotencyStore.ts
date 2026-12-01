import type { IdempotencyRecord } from "../interfaces/IdempotencyRecord.ts";
import type { IdempotencyStore } from "../interfaces/IdempotencyStore.ts";
import type { ValkeyIdempotencyStoreInput } from "../interfaces/ValkeyIdempotencyStoreInput.ts";

/** Prefix of the Valkey keys of `Idempotency-Key` records; the service and the scoped key follow. */
const KEY_PREFIX = "fundus:idempotency:";

/** A service slug; it cannot contain `:`, so prefixes of different services never overlap. */
const SERVICE_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/** How often `claim` tries again when the record it found expired meanwhile. */
const CLAIM_ATTEMPTS = 3;

/**
 * Creates an `IdempotencyStore` in Valkey, shared by every replica: a
 * record is a JSON string that expires at its `expiresAt`, and `claim`
 * stores it with `SET … NX`, so only one replica runs the first request.
 * Keys are `fundus:idempotency:<service>:<key>`, so services sharing one
 * Valkey never meet; a `service` that is no slug is refused.
 */
export function createValkeyIdempotencyStore(input: ValkeyIdempotencyStoreInput): IdempotencyStore {
  if (!SERVICE_PATTERN.test(input.service)) throw new Error(`${input.service} is no service slug.`);
  const { valkey } = input;
  const prefix = `${KEY_PREFIX}${input.service}:`;
  return {
    claim: async (key, record) => {
      for (let attempt = 0; attempt < CLAIM_ATTEMPTS; attempt++) {
        const stored = await valkey.set(
          `${prefix}${key}`,
          JSON.stringify(record),
          "PXAT",
          record.expiresAt,
          "NX",
        );
        if (stored === "OK") return undefined;
        const current = await valkey.get(`${prefix}${key}`);
        if (current !== null) return JSON.parse(current) as IdempotencyRecord;
      }
      throw new Error("The Idempotency-Key could not be claimed.");
    },
    save: async (key, record) => {
      await valkey.set(`${prefix}${key}`, JSON.stringify(record), "PXAT", record.expiresAt);
    },
    remove: async (key) => {
      await valkey.del(`${prefix}${key}`);
    },
  };
}
