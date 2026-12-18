import type { CryptoKey } from "jose";
import { importSigningKeys } from "./importSigningKeys.ts";
import type { IJwksCache } from "../interfaces/IJwksCache.ts";
import type { ICreateJwksCacheArgs } from "../interfaces/ICreateJwksCacheArgs.ts";
import type { IJwksKeyLookup } from "../interfaces/IJwksKeyLookup.ts";

/** How long a lookup on expired keys waits after a failed read before it reads again, in milliseconds. */
const EXPIRED_RETRY_MS = 1_000;

/**
 * Creates the JWKS cache of one verifier: the keys are read once and used
 * for `maxAgeMs`, then read again (after a failed read, at most once a
 * second). An unknown `kid` reads them again at most once per
 * `refreshIntervalMs`. Concurrent lookups share one read, and a read that
 * fails or yields no usable key keeps the keys read before. Once the keys
 * are older than `maxAgeMs` and cannot be read again, nothing verifies
 * (`unavailable`), so a product never trusts keys the platform may have
 * retired.
 */
export function createJwksCache(input: ICreateJwksCacheArgs): IJwksCache {
  let keys = new Map<string, CryptoKey>();
  let readAt = Number.NEGATIVE_INFINITY;
  let attemptedAt = Number.NEGATIVE_INFINITY;
  let failedAt = Number.NEGATIVE_INFINITY;
  let failure: unknown;
  let reading: Promise<void> | undefined;

  /** Reads the JWKS and keeps its keys, or records why it failed. */
  const load = async (): Promise<void> => {
    attemptedAt = Date.now();
    const document = await input.fetchJson(input.url);
    const imported = document.isOk ? await importSigningKeys(document.value) : document;
    if (imported.isOk) {
      keys = imported.value;
      readAt = Date.now();
      return;
    }
    failedAt = Date.now();
    failure = imported.error;
  };

  /** Reads the JWKS once; lookups arriving meanwhile wait for the same read. */
  const read = (): Promise<void> => {
    if (reading === undefined) {
      reading = load().finally(() => {
        reading = undefined;
      });
    }
    return reading;
  };

  /** Whether the keys are older than `maxAgeMs`. */
  const isStale = (): boolean => Date.now() - readAt >= input.maxAgeMs;

  /** Whether expired keys may be read again: a read runs, or the last one did not just fail. */
  const mayReadExpired = (): boolean => reading !== undefined || Date.now() - failedAt >= EXPIRED_RETRY_MS;

  /** Whether an unknown `kid` may read the keys again: a read runs, or the last one is old enough. */
  const mayReadUnknown = (): boolean =>
    reading !== undefined || Date.now() - attemptedAt >= input.refreshIntervalMs;

  return {
    keyOf: async (keyId): Promise<IJwksKeyLookup> => {
      if (isStale() && mayReadExpired()) await read();
      if (isStale()) return { status: "unavailable", cause: failure };
      if (!keys.has(keyId) && mayReadUnknown()) {
        await read();
        if (isStale()) return { status: "unavailable", cause: failure };
      }
      const key = keys.get(keyId);
      return key === undefined ? { status: "unknown" } : { status: "found", key };
    },
  };
}
