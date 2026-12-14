import { z } from "zod";

/**
 * The part of a client registration response (RFC 7591 §3.2.1) the client uses.
 */
export const registrationResponseSchema: z.ZodObject<{
  client_id: z.ZodString;
  client_secret: z.ZodOptional<z.ZodString>;
  client_secret_expires_at: z.ZodOptional<z.ZodNumber>;
  token_endpoint_auth_method: z.ZodOptional<z.ZodString>;
  redirect_uris: z.ZodOptional<z.ZodArray<z.ZodString>>;
  grant_types: z.ZodOptional<z.ZodArray<z.ZodString>>;
  response_types: z.ZodOptional<z.ZodArray<z.ZodString>>;
}> = z.object({
  client_id: z.string().min(1),
  client_secret: z.string().min(1).optional(),
  client_secret_expires_at: z.number().int().nonnegative().optional(),
  token_endpoint_auth_method: z.string().optional(),
  redirect_uris: z.array(z.string()).optional(),
  grant_types: z.array(z.string()).optional(),
  response_types: z.array(z.string()).optional(),
});
