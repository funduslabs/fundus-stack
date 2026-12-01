import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { signInsAttributesSchema } from "./signInsAttributesSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `SignIns`.
 */
export const signInsSchema = z.object({
  type: z.literal("sign-ins"),
  id: idSchema,
  attributes: signInsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `sessions`.
       */
      session: toOneSchema.optional(),
    })
    .optional(),
});
