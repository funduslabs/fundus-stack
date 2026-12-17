import { z } from "zod";
import { applicationsAttributesSchema } from "./applicationsAttributesSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `Applications`.
 */
export const applicationsSchema = z.object({
  type: z.literal("applications"),
  id: idSchema,
  attributes: applicationsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
