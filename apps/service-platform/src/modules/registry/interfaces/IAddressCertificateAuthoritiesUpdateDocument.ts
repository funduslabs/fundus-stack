import type { z } from "zod";
import type { addressCertificateAuthoritiesUpdateDocumentSchema } from "../schemas/addressCertificateAuthoritiesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `AddressCertificateAuthoritiesUpdateDocument`, as its zod schema outputs it.
 */
export type IAddressCertificateAuthoritiesUpdateDocument = z.infer<
  typeof addressCertificateAuthoritiesUpdateDocumentSchema
>;
