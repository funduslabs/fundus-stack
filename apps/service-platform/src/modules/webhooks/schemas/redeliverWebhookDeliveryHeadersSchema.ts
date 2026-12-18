import { z } from "zod";

/**
 * Header parameters of `redeliverWebhookDelivery` (POST /webhook-deliveries/{id}/redeliver).
 */
export const redeliverWebhookDeliveryHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
