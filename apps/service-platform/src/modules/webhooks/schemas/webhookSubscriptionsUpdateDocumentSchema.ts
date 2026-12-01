import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `WebhookSubscriptionsUpdateDocument`.
 */
export const webhookSubscriptionsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("webhook-subscriptions"),
    id: idSchema,
    attributes: z.object({
      url: z.url().optional(),
      description: z.string().max(500).optional(),
      eventTypes: z.array(z.string()).min(1).optional(),
      status: z.enum(["active", "disabled"]).optional(),
    }),
  }),
});
