import type { z } from "zod";
import type { deleteAddressCertificateAuthorityHeadersSchema } from "../schemas/deleteAddressCertificateAuthorityHeadersSchema.ts";
import type { addressCertificateAuthorityPathSchema } from "../schemas/addressCertificateAuthorityPathSchema.ts";

/**
 * What `deleteAddressCertificateAuthorityHandler` reads from the request.
 */
export interface IDeleteAddressCertificateAuthorityRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addressCertificateAuthorityPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteAddressCertificateAuthorityHeadersSchema>;
}
