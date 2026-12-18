import { z } from "zod";

/**
 * Header parameters of `rotateSecretWebhookSubscription` (POST /webhook-subscriptions/{id}/rotate-secret).
 */
export const rotateSecretWebhookSubscriptionHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
