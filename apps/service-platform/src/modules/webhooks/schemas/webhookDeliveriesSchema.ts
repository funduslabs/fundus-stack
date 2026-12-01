import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";
import { webhookDeliveriesAttributesSchema } from "./webhookDeliveriesAttributesSchema.ts";

/**
 * The OpenAPI component `WebhookDeliveries`.
 */
export const webhookDeliveriesSchema = z.object({
  type: z.literal("webhook-deliveries"),
  id: idSchema,
  attributes: webhookDeliveriesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `webhook-subscriptions`.
       */
      subscription: toOneSchema.optional(),
      /**
       * Links to `webhook-deliveries`.
       */
      redeliveryOf: toOneSchema.optional(),
    })
    .optional(),
});
