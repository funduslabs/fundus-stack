import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `AddressCertificateAuthoritiesUpdateDocument`: the origin never changes.
 */
export const addressCertificateAuthoritiesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("address-certificate-authorities"),
    id: idSchema,
    attributes: z
      .object({
        certificateAuthority: z.string().min(1).max(65536).nullable().optional(),
        isBlocked: z.boolean().optional(),
      })
      .optional(),
  }),
});
