import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { webhookSubscriptionsAttributesSchema } from "./webhookSubscriptionsAttributesSchema.ts";

/**
 * The OpenAPI component `WebhookSubscriptions`.
 */
export const webhookSubscriptionsSchema = z.object({
  type: z.literal("webhook-subscriptions"),
  id: idSchema,
  attributes: webhookSubscriptionsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
