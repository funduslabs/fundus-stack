import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `CustomerModulesUpdateDocument`: the slug never changes.
 */
export const customerModulesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("customer-modules"),
    id: idSchema,
    attributes: z.object({
      name: z.string().min(1).max(100).optional(),
      description: z.string().max(500).optional(),
      url: z.url().max(2048).optional(),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
