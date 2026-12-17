import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `CertificateAuthoritiesDocument`.
 */
export const certificateAuthoritiesDocumentSchema = z.object({
  data: z.object({
    type: z.literal("certificate-authorities"),
    id: idSchema,
    attributes: z.object({
      certificate: z.string().optional(),
      subject: z.string().optional(),
      fingerprintSha256: z.string().optional(),
      validFrom: timestampSchema.optional(),
      validUntil: timestampSchema.optional(),
    }),
    links: z.object({ self: z.string() }).optional(),
  }),
});
