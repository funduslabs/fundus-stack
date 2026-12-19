import { z } from "zod";

/**
 * The key set behind the `jwks_uri` of an identity provider, before the
 * keys that cannot verify a signature are left out (`providerSigningKeysOf`).
 */
export const providerJwksSchema = z.object({
  keys: z.array(z.record(z.string(), z.unknown())).max(50),
});
