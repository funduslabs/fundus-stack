import { z } from "zod";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/** zod schema of a `webhook-subscriptions` resource: its attributes with `id`, never its secret. */
export const webhookSubscriptionSchema: z.ZodType<IWebhookSubscription> = z.object({
  id: z.string(),
  url: z.string().exactOptional(),
  description: z.string().exactOptional(),
  eventTypes: z.array(z.string()).exactOptional(),
  status: z.enum(["active", "disabled"]).exactOptional(),
  disabledReason: z.enum(["manual", "consecutive_failures"]).nullable().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
