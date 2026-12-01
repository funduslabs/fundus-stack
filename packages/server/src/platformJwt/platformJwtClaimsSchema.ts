import { z } from "zod";

/**
 * zod schema of the claims of a platform JWT (ADR G-0012 §4); `aud` is one
 * string, not a list, and other claims are dropped.
 */
export const platformJwtClaimsSchema = z.object({
  /** The tenant issuer. */
  iss: z.string(),
  /** The product slug. */
  aud: z.string(),
  /** The principal id. */
  sub: z.string().min(1),
  /** User or service account. */
  principalType: z.enum(["user", "service_account"]),
  /** The tenant id. */
  tenantId: z.string().min(1),
  /** The acting OAuth client. */
  act: z
    .object({ sub: z.string().min(1) })
    .readonly()
    .optional(),
  /** Id of the JWT. */
  jti: z.string().min(1),
  /** Issued at, seconds since the epoch. */
  iat: z.number().int(),
  /** Expires at, seconds since the epoch. */
  exp: z.number().int(),
});
