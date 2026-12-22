import type { z } from "zod";
import type { addressCertificateAuthorityPathSchema } from "../schemas/addressCertificateAuthorityPathSchema.ts";
import type { getAddressCertificateAuthorityQuerySchema } from "../schemas/getAddressCertificateAuthorityQuerySchema.ts";

/**
 * What `getAddressCertificateAuthorityHandler` reads from the request.
 */
export interface IGetAddressCertificateAuthorityRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addressCertificateAuthorityPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getAddressCertificateAuthorityQuerySchema>;
}
