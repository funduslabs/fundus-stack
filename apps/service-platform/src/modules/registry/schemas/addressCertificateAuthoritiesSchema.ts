import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { addressCertificateAuthoritiesAttributesSchema } from "./addressCertificateAuthoritiesAttributesSchema.ts";

/**
 * The OpenAPI component `AddressCertificateAuthorities`.
 */
export const addressCertificateAuthoritiesSchema = z.object({
  type: z.literal("address-certificate-authorities"),
  id: idSchema,
  attributes: addressCertificateAuthoritiesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
