import type { KeyVaultSecret } from "./interfaces/KeyVaultSecret.ts";
import type { SecretCache } from "./interfaces/SecretCache.ts";

/** Most secrets the cache holds; the oldest entry goes first. */
const MAX_ENTRIES = 1000;

/**
 * An in-memory cache that keeps Key Vault secrets for `ttl` milliseconds,
 * never past a secret's own expiry; with a `ttl` of 0 it keeps nothing.
 * Each entry is dropped by a timer when it ends, so no value stays in
 * memory after that, even if nobody reads it again.
 *
 * @param ttl - How long an entry stays fresh, in milliseconds.
 * @returns The cache, which gets and sets secrets by key.
 */
export function createSecretCache(ttl: number): SecretCache {
  const entries = new Map<
    string,
    { readonly secret: KeyVaultSecret; readonly expiresAt: number; readonly timer: NodeJS.Timeout }
  >();

  /** Removes an entry and its timer. */
  function remove(key: string): void {
    const entry = entries.get(key);
    if (entry === undefined) return;
    clearTimeout(entry.timer);
    entries.delete(key);
  }

  return {
    get: (key) => {
      const entry = entries.get(key);
      if (entry === undefined) return undefined;
      if (Date.now() < entry.expiresAt) return entry.secret;
      remove(key);
      return undefined;
    },
    set: (key, secret) => {
      remove(key);
      const expiresAt = Math.min(Date.now() + ttl, secret.expiresAt ?? Infinity);
      if (ttl <= 0 || expiresAt <= Date.now()) return;
      if (entries.size >= MAX_ENTRIES) {
        const oldest = entries.keys().next();
        if (oldest.done !== true) remove(oldest.value);
      }
      const timer = setTimeout(() => remove(key), expiresAt - Date.now());
      timer.unref();
      entries.set(key, { secret, expiresAt, timer });
    },
  };
}
