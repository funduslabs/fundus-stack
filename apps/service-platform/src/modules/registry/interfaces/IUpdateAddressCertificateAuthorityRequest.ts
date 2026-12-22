import type { z } from "zod";
import type { addressCertificateAuthorityPathSchema } from "../schemas/addressCertificateAuthorityPathSchema.ts";
import type { addressCertificateAuthoritiesUpdateDocumentSchema } from "../schemas/addressCertificateAuthoritiesUpdateDocumentSchema.ts";
import type { updateAddressCertificateAuthorityHeadersSchema } from "../schemas/updateAddressCertificateAuthorityHeadersSchema.ts";

/**
 * What `updateAddressCertificateAuthorityHandler` reads from the request.
 */
export interface IUpdateAddressCertificateAuthorityRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addressCertificateAuthorityPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateAddressCertificateAuthorityHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof addressCertificateAuthoritiesUpdateDocumentSchema>;
}
