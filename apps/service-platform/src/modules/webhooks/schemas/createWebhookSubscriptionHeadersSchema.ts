import { z } from "zod";

/**
 * Header parameters of `createWebhookSubscription` (POST /webhook/subscriptions).
 */
export const createWebhookSubscriptionHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
