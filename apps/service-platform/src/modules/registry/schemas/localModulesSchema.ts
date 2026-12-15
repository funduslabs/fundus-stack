import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { localModulesAttributesSchema } from "./localModulesAttributesSchema.ts";

/**
 * The OpenAPI component `LocalModules`.
 */
export const localModulesSchema = z.object({
  type: z.literal("local-modules"),
  id: idSchema,
  attributes: localModulesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
