import type { JWK } from "jose";
import { z } from "zod";
import { isPublicJwk } from "./isPublicJwk.ts";

/**
 * The public keys of a client that authenticates with `private_key_jwt`,
 * the OpenAPI component `ClientJwks`.
 */
export const clientJwksSchema = z.object({
  keys: z.array(z.custom<JWK>(isPublicJwk, "jwks must hold public RSA or EC keys only.")).min(1).max(10),
});
