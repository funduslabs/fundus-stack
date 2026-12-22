import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { addressCertificateAuthoritiesSchema } from "./addressCertificateAuthoritiesSchema.ts";

/**
 * The OpenAPI component `AddressCertificateAuthoritiesListDocument`.
 */
export const addressCertificateAuthoritiesListDocumentSchema = z.object({
  data: z.array(addressCertificateAuthoritiesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
