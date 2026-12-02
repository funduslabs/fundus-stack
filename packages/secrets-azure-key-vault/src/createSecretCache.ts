import type { KeyVaultSecret } from "./interfaces/KeyVaultSecret.ts";
import type { SecretCache } from "./interfaces/SecretCache.ts";

/** Most secrets the cache holds; the oldest entry goes first. */
const MAX_ENTRIES = 1000;

/**
 * An in-memory cache that keeps Key Vault secrets for `ttl` milliseconds,
 * never past a secret's own expiry; with a `ttl` of 0 it keeps nothing.
 */
export function createSecretCache(ttl: number): SecretCache {
  const entries = new Map<string, { readonly secret: KeyVaultSecret; readonly expiresAt: number }>();
  return {
    get: (key) => {
      const entry = entries.get(key);
      if (entry === undefined) return undefined;
      if (Date.now() < entry.expiresAt) return entry.secret;
      entries.delete(key);
      return undefined;
    },
    set: (key, secret) => {
      if (ttl <= 0) return;
      entries.delete(key);
      if (entries.size >= MAX_ENTRIES) {
        const oldest = entries.keys().next();
        if (oldest.done !== true) entries.delete(oldest.value);
      }
      entries.set(key, { secret, expiresAt: Math.min(Date.now() + ttl, secret.expiresAt ?? Infinity) });
    },
  };
}
