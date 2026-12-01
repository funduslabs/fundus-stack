import type { CryptoKey } from "jose";
import { importSigningKeys } from "./importSigningKeys.ts";
import type { JwksCache } from "./interfaces/JwksCache.ts";
import type { JwksCacheInput } from "./interfaces/JwksCacheInput.ts";
import type { JwksKeyLookup } from "./interfaces/JwksKeyLookup.ts";

/**
 * Creates the JWKS cache of one verifier: the keys are read once and used
 * for `maxAgeMs`; an unknown `kid` reads them again, at most once per
 * `refreshIntervalMs`, which also spaces out retries after a failed read.
 * Concurrent lookups share one read. Once the keys are older than
 * `maxAgeMs` and cannot be read again, nothing verifies (`unavailable`),
 * so a product never trusts keys the platform may have retired.
 */
export function createJwksCache(input: JwksCacheInput): JwksCache {
  let keys = new Map<string, CryptoKey>();
  let readAt = Number.NEGATIVE_INFINITY;
  let attemptedAt = Number.NEGATIVE_INFINITY;
  let failure = "the JWKS was not read yet";
  let reading: Promise<void> | undefined;

  /** Reads the JWKS once; lookups arriving meanwhile wait for the same read. */
  const read = (): Promise<void> => {
    reading ??= (async () => {
      attemptedAt = Date.now();
      try {
        keys = await importSigningKeys(await input.fetchJson(input.url));
        readAt = Date.now();
      } catch (error) {
        failure = `the JWKS could not be read: ${error instanceof Error ? error.message : String(error)}`;
      } finally {
        reading = undefined;
      }
    })();
    return reading;
  };

  /** Whether another read may start now, or one is already running. */
  const mayRead = (): boolean => reading !== undefined || Date.now() - attemptedAt >= input.refreshIntervalMs;

  /** Whether the keys are older than `maxAgeMs`. */
  const isStale = (): boolean => Date.now() - readAt >= input.maxAgeMs;

  return {
    keyOf: async (keyId): Promise<JwksKeyLookup> => {
      if (isStale() && mayRead()) await read();
      if (isStale()) return { status: "unavailable", reason: failure };
      if (!keys.has(keyId) && mayRead()) await read();
      const key = keys.get(keyId);
      return key === undefined ? { status: "unknown" } : { status: "found", key };
    },
  };
}
