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
  access_token: z.string().min(1),
  token_type: z.string().regex(/^bearer$/i),
  expires_in: z.coerce.number().int().nonnegative().optional(),
  refresh_token: z.string().min(1).optional(),
  scope: z.string().optional(),
});
