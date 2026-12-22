import { z } from "zod";
import { addressCertificateAuthoritiesSchema } from "./addressCertificateAuthoritiesSchema.ts";

/**
 * The OpenAPI component `AddressCertificateAuthoritiesDocument`.
 */
export const addressCertificateAuthoritiesDocumentSchema = z.object({
  data: addressCertificateAuthoritiesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
