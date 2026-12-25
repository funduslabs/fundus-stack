import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `DemoContactRequestsDocument`.
 */
export const demoContactRequestsDocumentSchema = z.object({
  data: z.object({
    type: z.literal("demo-contact-requests"),
    id: idSchema,
    attributes: z.object({ feature: z.string() }),
  }),
});
