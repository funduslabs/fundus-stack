import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `DemoModesDocument`.
 */
export const demoModesDocumentSchema = z.object({
  data: z.object({
    type: z.literal("demo-modes"),
    id: idSchema,
    attributes: z.object({
      isActive: z.boolean().optional(),
      offFeatures: z.array(z.string()).optional(),
      contactUrl: z.url().optional(),
      isContactReported: z.boolean().optional(),
      handedOverAt: z.iso.datetime().optional(),
      peopleCount: z.int().min(0).optional(),
    }),
    links: z.object({ self: z.string() }).optional(),
  }),
});
