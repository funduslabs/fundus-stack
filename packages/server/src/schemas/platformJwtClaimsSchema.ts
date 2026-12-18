import { z } from "zod";

/**
 * zod schema of the claims of a platform JWT, an RFC 9068 access token
 * (policy § 9.6 (1)); `aud` is one string, not a list, and other claims are
 * dropped.
 */
export const platformJwtClaimsSchema: z.ZodObject<{
  iss: z.ZodString;
  aud: z.ZodString;
  sub: z.ZodString;
  client_id: z.ZodString;
  tenantId: z.ZodOptional<z.ZodString>;
  act: z.ZodOptional<
    z.ZodReadonly<
      z.ZodObject<{
        sub: z.ZodString;
      }>
    >
  >;
  jti: z.ZodString;
  iat: z.ZodNumber;
  exp: z.ZodNumber;
}> = z.object({
  /** The tenant issuer, or the operator address in the JWT of an operator. */
  iss: z.string(),
  /** The slug of the receiving service. */
  aud: z.string(),
  /** The principal id. */
  sub: z.string().min(1),
  /** The OAuth client that asked for the call. */
  client_id: z.string().min(1),
  /** The tenant id; an operator has none. */
  tenantId: z.string().min(1).optional(),
  /** The principal that acts for `sub` (RFC 8693). */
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
