import type { z } from "zod";
import type { getCertificateAuthorityQuerySchema } from "../schemas/getCertificateAuthorityQuerySchema.ts";

/**
 * What `getCertificateAuthorityHandler` reads from the request.
 */
export interface GetCertificateAuthorityRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof getCertificateAuthorityQuerySchema>;
}
