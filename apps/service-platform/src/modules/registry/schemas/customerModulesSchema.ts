import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { customerModulesAttributesSchema } from "./customerModulesAttributesSchema.ts";

/**
 * The OpenAPI component `CustomerModules`.
 */
export const customerModulesSchema = z.object({
  type: z.literal("customer-modules"),
  id: idSchema,
  attributes: customerModulesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
