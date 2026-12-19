import { importSigningKeys } from "./importSigningKeys.ts";
import type { IJwksCache } from "../interfaces/IJwksCache.ts";
import type { ICreateJwksCacheArgs } from "../interfaces/ICreateJwksCacheArgs.ts";
import type { IJwksKeyLookup } from "../interfaces/IJwksKeyLookup.ts";
import type { IJwksState } from "../interfaces/IJwksState.ts";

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
 *
 * @param input - The JWKS URL, how to read it and how long and how often the keys are read.
 * @returns The cache, whose `keyOf` finds the key of a `kid`.
 */
export function createJwksCache(input: ICreateJwksCacheArgs): IJwksCache {
  let state = emptyState();
  let reading: Promise<void> | undefined;

  /** Reads the JWKS once; lookups arriving meanwhile wait for the same read. */
  const read = (): Promise<void> => {
    reading ??= load(state, input)
      .then((next) => {
        state = next;
      })
      .finally(() => {
        reading = undefined;
      });
    return reading;
  };

  /** Whether the keys are older than `maxAgeMs`. */
  const isStale = (): boolean => Date.now() - state.readAt >= input.maxAgeMs;

  return {
    keyOf: async (keyId): Promise<IJwksKeyLookup> => {
      // Expired keys are read again unless the last read just failed; a running read is always joined.
      if (isStale() && (reading !== undefined || Date.now() - state.failedAt >= EXPIRED_RETRY_MS))
        await read();
      if (isStale()) return { status: "unavailable", cause: state.failure };
      // An unknown `kid` reads the keys again once the last read is old enough.
      if (
        !state.keys.has(keyId) &&
        (reading !== undefined || Date.now() - state.attemptedAt >= input.refreshIntervalMs)
      ) {
        await read();
        if (isStale()) return { status: "unavailable", cause: state.failure };
      }
      const key = state.keys.get(keyId);
      return key === undefined ? { status: "unknown" } : { status: "found", key };
    },
  };
}

/** The state before the first read: no keys, never read. */
function emptyState(): IJwksState {
  const never = Number.NEGATIVE_INFINITY;
  return { keys: new Map(), readAt: never, attemptedAt: never, failedAt: never };
}

/** Reads the JWKS: the state with its keys, or with why it failed and the keys read before. */
async function load(state: IJwksState, input: ICreateJwksCacheArgs): Promise<IJwksState> {
  const attemptedAt = Date.now();
  const document = await input.fetchJson(input.url);
  const imported = document.isOk ? await importSigningKeys(document.value) : document;
  if (imported.isOk) return { ...state, attemptedAt, keys: imported.value, readAt: Date.now() };
  return { ...state, attemptedAt, failedAt: Date.now(), failure: imported.error };
}
