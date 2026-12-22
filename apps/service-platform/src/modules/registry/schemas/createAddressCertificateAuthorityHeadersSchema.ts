import { z } from "zod";

/**
 * Header parameters of `createAddressCertificateAuthority` (POST /address-certificate-authorities).
 */
export const createAddressCertificateAuthorityHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
