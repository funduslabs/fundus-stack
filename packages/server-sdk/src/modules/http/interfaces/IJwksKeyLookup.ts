import type { CryptoKey } from "jose";

/**
 * Outcome of looking up a key by `kid`: the key, `unknown` when the
 * current JWKS does not list it, `unavailable` when no current JWKS could
 * be read.
 */
export type IJwksKeyLookup =
  | { readonly status: "found"; readonly key: CryptoKey }
  | { readonly status: "unknown" }
  | { readonly status: "unavailable"; readonly cause: unknown };
