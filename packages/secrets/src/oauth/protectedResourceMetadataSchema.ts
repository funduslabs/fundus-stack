import { z } from "zod";

/**
 * The part of Protected Resource Metadata (RFC 9728 §2) the client uses.
 * `authorization_servers` is optional in the RFC, required here.
 */
export const protectedResourceMetadataSchema: z.ZodObject<{
  resource: z.ZodString;
  authorization_servers: z.ZodArray<z.ZodString>;
  scopes_supported: z.ZodOptional<z.ZodArray<z.ZodString>>;
}> = z.object({
  resource: z.string().min(1),
  authorization_servers: z.array(z.string().min(1)).min(1),
  scopes_supported: z.array(z.string()).optional(),
});
