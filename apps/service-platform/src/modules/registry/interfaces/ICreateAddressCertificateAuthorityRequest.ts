import type { z } from "zod";
import type { createAddressCertificateAuthorityHeadersSchema } from "../schemas/createAddressCertificateAuthorityHeadersSchema.ts";
import type { addressCertificateAuthoritiesCreateDocumentSchema } from "../schemas/addressCertificateAuthoritiesCreateDocumentSchema.ts";

/**
 * What `createAddressCertificateAuthorityHandler` reads from the request.
 */
export interface ICreateAddressCertificateAuthorityRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createAddressCertificateAuthorityHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof addressCertificateAuthoritiesCreateDocumentSchema>;
}
