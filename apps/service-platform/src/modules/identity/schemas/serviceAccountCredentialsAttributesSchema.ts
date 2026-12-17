import { z } from "zod";
import { publicJwkSchema } from "../../../shared/clientKeys/publicJwkSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `ServiceAccountCredentialsAttributes`.
 */
export const serviceAccountCredentialsAttributesSchema = z.object({
  /**
   * `secret` is a client secret for `client_secret_basic`, `key` a public key for `private_key_jwt`.
   */
  kind: z.enum(["secret", "key"]).optional(),
  name: z.string().min(1).max(120).optional(),
  /**
   * The public key of a `key`; null for a `secret`.
   */
  publicKey: publicJwkSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastUsedAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
