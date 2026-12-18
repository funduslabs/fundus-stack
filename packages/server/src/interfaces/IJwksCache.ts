import type { IJwksKeyLookup } from "./IJwksKeyLookup.ts";

/**
 * The cached JWKS of the platform, created by `createJwksCache`.
 */
export interface IJwksCache {
  /** The public key with this `kid`; reads the JWKS again when it is too old or does not list the `kid`. */
  readonly keyOf: (keyId: string) => Promise<IJwksKeyLookup>;
}
