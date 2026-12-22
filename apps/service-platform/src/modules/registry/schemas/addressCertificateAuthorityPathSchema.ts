import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of the operations on one certificate authority of an address (/address-certificate-authorities/{id}).
 */
export const addressCertificateAuthorityPathSchema = z.object({
  id: idSchema,
});
