import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { signInsAttributesSchema } from "./signInsAttributesSchema.ts";
import { toOneSchema } from "../../../schemas/toOneSchema.ts";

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
