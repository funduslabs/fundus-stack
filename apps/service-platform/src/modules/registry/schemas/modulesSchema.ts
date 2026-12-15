import { z } from "zod";
import { modulesAttributesSchema } from "./modulesAttributesSchema.ts";

/**
 * The OpenAPI component `Modules`.
 */
export const modulesSchema = z.object({
  type: z.literal("modules"),
  id: z.string(),
  attributes: modulesAttributesSchema,
});
