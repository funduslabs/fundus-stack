import { z } from "zod";

/**
 * Header parameters of `deleteAddressCertificateAuthority` (DELETE /address-certificate-authorities/{id}).
 */
export const deleteAddressCertificateAuthorityHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
