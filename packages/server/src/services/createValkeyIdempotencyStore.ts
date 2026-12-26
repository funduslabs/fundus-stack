import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IIdempotencyRecord } from "../interfaces/IIdempotencyRecord.ts";
import type { IIdempotencyStore } from "../interfaces/IIdempotencyStore.ts";
import type { ICreateValkeyIdempotencyStoreArgs } from "../interfaces/ICreateValkeyIdempotencyStoreArgs.ts";
import { idempotencyRecordSchema } from "../schemas/idempotencyRecordSchema.ts";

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
 * Valkey never meet.
 *
 * @param input - The Valkey client and the slug of the service.
 * @returns The store, or `invalid_config` for a `service` that is no slug.
 */
export function createValkeyIdempotencyStore(
  input: ICreateValkeyIdempotencyStoreArgs,
): IResult<IIdempotencyStore, IError<"invalid_config">> {
  if (!SERVICE_PATTERN.test(input.service)) {
    return err({ code: "invalid_config", detail: `${input.service} is no service slug.` });
  }
  const { valkey } = input;
  const prefix = `${KEY_PREFIX}${input.service}:`;
  return ok({
    claim: async (key, record) => {
      for (let attempt = 0; attempt < CLAIM_ATTEMPTS; attempt++) {
        const stored = await valkey.set(
          `${prefix}${key}`,
          JSON.stringify(record),
          "PXAT",
          record.expiresAt,
          "NX",
        );
        if (stored === "OK") return ok(undefined);
        const current = await valkey.get(`${prefix}${key}`);
        if (current !== null) return recordOf(current);
      }
      return err({ code: "unavailable", detail: "The Idempotency-Key could not be claimed." });
    },
    save: async (key, record) => {
      await valkey.set(`${prefix}${key}`, JSON.stringify(record), "PXAT", record.expiresAt);
    },
    remove: async (key) => {
      await valkey.del(`${prefix}${key}`);
    },
  });
}

/** The record a claim found, or `unavailable` when the stored value is no record. */
function recordOf(stored: string): IResult<IIdempotencyRecord, IError<"unavailable">> {
  const parsed = idempotencyRecordSchema.safeParse(JSON.parse(stored));
  if (parsed.success) return ok(parsed.data);
  return err({ code: "unavailable", detail: "The stored Idempotency-Key record cannot be read." });
}
