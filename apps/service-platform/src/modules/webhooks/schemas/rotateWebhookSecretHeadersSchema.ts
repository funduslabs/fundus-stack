import { z } from "zod";

/**
 * Header parameters of `rotateWebhookSecret` (POST /webhook/subscriptions/{id}/rotate-secret).
 */
export const rotateWebhookSecretHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
