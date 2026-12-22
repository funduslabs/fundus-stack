import { z } from "zod";

/**
 * Header parameters of `updateAddressCertificateAuthority` (PATCH /address-certificate-authorities/{id}).
 */
export const updateAddressCertificateAuthorityHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
