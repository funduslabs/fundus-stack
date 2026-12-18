import { z } from "zod";

/**
 * Query parameters of `getWebhookSubscription` (GET /webhook-subscriptions/{id}).
 */
export const getWebhookSubscriptionQuerySchema = z.object({
  "fields[webhook-subscriptions]": z.string().optional(),
});
