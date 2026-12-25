import { z } from "zod";

/**
 * The OpenAPI component `DemoContactRequestsCreateDocument`.
 */
export const demoContactRequestsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("demo-contact-requests"),
    attributes: z.object({ feature: z.string().min(1).max(200) }).strict(),
  }),
});
