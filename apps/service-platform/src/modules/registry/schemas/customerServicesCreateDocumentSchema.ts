import { z } from "zod";
import { customerServiceSlugSchema } from "./customerServiceSlugSchema.ts";

/**
 * The OpenAPI component `CustomerServicesCreateDocument`.
 */
export const customerServicesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("customer-services"),
    attributes: z.object({
      slug: customerServiceSlugSchema,
      url: z.url().max(2048),
      certificateAuthority: z.string().min(1).max(65536),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
