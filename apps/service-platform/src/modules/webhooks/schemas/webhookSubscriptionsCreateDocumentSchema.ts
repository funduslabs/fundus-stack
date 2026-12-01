import { z } from "zod";

/**
 * The OpenAPI component `WebhookSubscriptionsCreateDocument`.
 */
export const webhookSubscriptionsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("webhook-subscriptions"),
    attributes: z.object({
      url: z.url(),
      description: z.string().max(500).optional(),
      eventTypes: z.array(z.string()).min(1),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
