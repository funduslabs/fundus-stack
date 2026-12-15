import { z } from "zod";

/**
 * The OpenAPI component `ModulesAttributes`.
 */
export const modulesAttributesSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  source: z.enum(["installation", "tenant"]).optional(),
  position: z.number().int().min(0).optional(),
});
