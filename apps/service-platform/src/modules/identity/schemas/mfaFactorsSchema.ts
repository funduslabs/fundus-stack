import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { mfaFactorsAttributesSchema } from "./mfaFactorsAttributesSchema.ts";

/**
 * The OpenAPI component `MfaFactors`.
 */
export const mfaFactorsSchema = z.object({
  type: z.literal("mfa-factors"),
  id: idSchema,
  attributes: mfaFactorsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
