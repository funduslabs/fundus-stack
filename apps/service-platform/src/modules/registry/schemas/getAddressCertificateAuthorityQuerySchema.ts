import { z } from "zod";

/**
 * Query parameters of `getAddressCertificateAuthority` (GET /address-certificate-authorities/{id}).
 */
export const getAddressCertificateAuthorityQuerySchema = z.object({
  "fields[address-certificate-authorities]": z.string().optional(),
});
