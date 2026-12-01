import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { recoveryCodeSetsAttributesSchema } from "./recoveryCodeSetsAttributesSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `RecoveryCodeSets`.
 */
export const recoveryCodeSetsSchema = z.object({
  type: z.literal("recovery-code-sets"),
  id: idSchema,
  attributes: recoveryCodeSetsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `mfa-factors`.
       */
      mfaFactor: toOneSchema.optional(),
    })
    .optional(),
});
