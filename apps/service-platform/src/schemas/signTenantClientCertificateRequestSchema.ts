import { z } from "zod";

/** The body of a certificate request: the tenant and one PEM of at most 8 KiB. */
export const signTenantClientCertificateRequestSchema: z.ZodObject<{
  tenantId: z.ZodUUID;
  request: z.ZodString;
}> = z.object({
  /** The tenant whose authority signs. */
  tenantId: z.uuid(),
  /** The PKCS #10 certificate request of the gateway, as PEM. */
  request: z.string().min(1).max(8192),
});
