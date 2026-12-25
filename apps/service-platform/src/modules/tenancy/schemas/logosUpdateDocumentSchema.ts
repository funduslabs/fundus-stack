import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { LOGO_LIMITS } from "../constants/LOGO_LIMITS.ts";

/**
 * The OpenAPI component `LogosUpdateDocument`.
 */
export const logosUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("logos"),
    id: idSchema,
    attributes: z.strictObject({
      /** The file in base64, as RFC 4648 § 4 writes it; `null` removes the logo. */
      image: z
        .string()
        .min(1)
        .max(LOGO_LIMITS.base64Length)
        .refine((value) => Buffer.from(value, "base64").toString("base64") === value, "Invalid base64")
        .nullable(),
    }),
  }),
});
