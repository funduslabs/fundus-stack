import { z } from "zod";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";

/**
 * zod schema of a `webhook-deliveries` resource: its attributes with `id`;
 * `subscriptionId` and `redeliveryOf` come from its relationships.
 */
export const webhookDeliverySchema: z.ZodType<Omit<IWebhookDelivery, "subscriptionId" | "redeliveryOf">> =
  z.object({
    id: z.string(),
    eventId: z.string().exactOptional(),
    eventType: z.string().exactOptional(),
    status: z.enum(["pending", "succeeded", "failed", "dead"]).exactOptional(),
    attempts: z.number().exactOptional(),
    responseStatus: z.number().nullable().exactOptional(),
    lastAttemptAt: z.string().nullable().exactOptional(),
    nextAttemptAt: z.string().nullable().exactOptional(),
    createdAt: z.string().exactOptional(),
  });
