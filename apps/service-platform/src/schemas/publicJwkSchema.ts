import type { JWK } from "jose";
import { z } from "zod";
import { isPublicJwk } from "../services/isPublicJwk.ts";

/**
 * A public RSA or EC key of a client, the OpenAPI component `PublicJwk`.
 */
export const publicJwkSchema = z.custom<JWK>(isPublicJwk, "A public RSA or EC key is required.");
