import { z } from "zod";

/**
 * The `scopes` of an identity provider in a request: OAuth scope tokens
 * (RFC 6749 § 3.3), at most 20; that `openid` is among them is checked
 * with the other attributes (`assertIdentityProviderAttributes`, `422`).
 */
export const identityProviderScopesSchema = z
  .array(z.string().regex(/^[\x21\x23-\x5B\x5D-\x7E]{1,100}$/u))
  .min(1)
  .max(20);
