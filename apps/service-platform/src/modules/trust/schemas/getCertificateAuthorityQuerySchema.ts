import { z } from "zod";

/**
 * The query of `GET /organization/certificate-authority`.
 */
export const getCertificateAuthorityQuerySchema = z.object({
  /** Sparse fieldset, e.g. `certificate,fingerprintSha256`. */
  "fields[certificate-authorities]": z.string().optional(),
});
