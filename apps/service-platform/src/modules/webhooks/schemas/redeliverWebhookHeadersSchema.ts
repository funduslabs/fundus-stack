import { z } from "zod";

/**
 * Header parameters of `redeliverWebhook` (POST /webhook/deliveries/{id}/redeliver).
 */
export const redeliverWebhookHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
