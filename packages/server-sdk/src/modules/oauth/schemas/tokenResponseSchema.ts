import { z } from "zod";

/**
 * A successful token response (RFC 6749 §5.1). `expires_in` may come as a
 * numeric string, as some servers send it.
 */
export const tokenResponseSchema: z.ZodObject<{
  access_token: z.ZodString;
  token_type: z.ZodString;
  expires_in: z.ZodOptional<z.ZodCoercedNumber>;
  refresh_token: z.ZodOptional<z.ZodString>;
  scope: z.ZodOptional<z.ZodString>;
}> = z.object({
  /** The access token. */
  access_token: z.string().min(1),
  /** Always `bearer`, any case. */
  token_type: z.string().regex(/^bearer$/i),
  /** Lifetime of the access token in seconds. */
  expires_in: z.coerce.number().int().nonnegative().optional(),
  /** A new refresh token. */
  refresh_token: z.string().min(1).optional(),
  /** Granted scopes, space separated. */
  scope: z.string().optional(),
});
