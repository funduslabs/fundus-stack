import { z } from "zod";
import { customerModuleSlugSchema } from "./customerModuleSlugSchema.ts";

/**
 * The OpenAPI component `CustomerModulesCreateDocument`.
 */
export const customerModulesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("customer-modules"),
    attributes: z.object({
      slug: customerModuleSlugSchema,
      name: z.string().min(1).max(100),
      description: z.string().max(500).optional(),
      url: z.url().max(2048),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
