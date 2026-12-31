import { z } from "zod";

/**
 * The OpenAPI component `AddressCertificateAuthoritiesCreateDocument`.
 */
export const addressCertificateAuthoritiesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("address-certificate-authorities"),
    attributes: z.object({
      origin: z.url().max(2048),
      certificateAuthority: z.string().min(1).max(65536).nullable(),
      isBlocked: z.boolean().optional(),
    }),
  }),
});
