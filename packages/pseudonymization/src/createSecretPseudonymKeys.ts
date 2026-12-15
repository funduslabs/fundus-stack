import { FundusError } from "@fundusstack/core";
import type { PseudonymKeyInput } from "./interfaces/PseudonymKeyInput.ts";
import type { PseudonymKeys } from "./interfaces/PseudonymKeys.ts";
import type { SecretPseudonymKeysInput } from "./interfaces/SecretPseudonymKeysInput.ts";

/** Default time a resolved key stays in memory. */
const DEFAULT_CACHE_MS = 5 * 60_000;

/** Bytes of a tenant key. */
const KEY_BYTES = 32;

/**
 * The tenant keys from the key store through `@fundusstack/secrets` (ADR
 * 0013 §6): each version is a secret reference the product configuration
 * names, resolved with the tenant's context. The value is base64 of 32
 * random bytes (`generateDataKey`); anything else is `invalid_config`,
 * without repeating the value. Resolved keys are cached in this closure
 * only, never on a reachable object; every call returns a copy.
 */
export function createSecretPseudonymKeys(input: SecretPseudonymKeysInput): PseudonymKeys {
  const cacheMs = input.cacheMs ?? DEFAULT_CACHE_MS;
  const cache = new Map<string, { readonly key: Uint8Array; readonly until: number }>();
  return {
    keyOf: async (key: PseudonymKeyInput) => {
      checkVersion(key.version);
      const id = JSON.stringify([key.tenantId, key.version]);
      const now = Date.now();
      const cached = cache.get(id);
      if (cached !== undefined && cached.until > now) return new Uint8Array(cached.key);
      const resolved = await input.resolver.resolve(input.referenceOf(key), { tenantId: key.tenantId });
      const bytes = Buffer.from(resolved.value, "base64");
      if (bytes.length !== KEY_BYTES || bytes.toString("base64") !== resolved.value.trim()) {
        throw new FundusError(
          "invalid_config",
          `The pseudonymization key version ${key.version} is not base64 of ${KEY_BYTES} bytes.`,
          { details: { version: key.version } },
        );
      }
      const expiresAt = resolved.expiresAt?.getTime() ?? Number.POSITIVE_INFINITY;
      const until = Math.min(now + cacheMs, expiresAt);
      if (until > now) cache.set(id, { key: new Uint8Array(bytes), until });
      else cache.delete(id);
      return new Uint8Array(bytes);
    },
  };
}

/** Throws `invalid_config` unless the version is an integer of at least 1. */
function checkVersion(version: number): void {
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new FundusError("invalid_config", "A key version is an integer of at least 1.");
  }
}
