import { z } from "zod";

/**
 * The decrypted `state`; see `IAuthorizationStatePayload`.
 */
export const authorizationStateSchema: z.ZodObject<{
  id: z.ZodString;
  iss: z.ZodString;
  cid: z.ZodString;
  ru: z.ZodString;
  res: z.ZodOptional<z.ZodString>;
  te: z.ZodString;
  isIssRequired: z.ZodBoolean;
  cv: z.ZodString;
  exp: z.ZodNumber;
  ctx: z.ZodOptional<z.ZodString>;
}> = z.object({
  /** Random id of the authorization, for single use. */
  id: z.string().min(1),
  /** Issuer the authorization was started at. */
  iss: z.string(),
  /** Client id. */
  cid: z.string(),
  /** Redirect URI, sent again with the code. */
  ru: z.string(),
  /** Resource indicator, if any. */
  res: z.string().optional(),
  /** Token endpoint the code is exchanged at. */
  te: z.string(),
  /** Whether `iss` was required when the authorization started. */
  isIssRequired: z.boolean(),
  /** PKCE code verifier. */
  cv: z.string(),
  /** Expiry, milliseconds since the epoch. */
  exp: z.number(),
  /** The product's context value. */
  ctx: z.string().optional(),
});
