import { z } from "zod";

/**
 * Query parameters of `getWebhookDelivery` (GET /webhook/deliveries/{id}).
 */
export const getWebhookDeliveryQuerySchema = z.object({
  /**
   * Relationships: `subscription`.
   */
  include: z.string().optional(),
  "fields[webhook-deliveries]": z.string().optional(),
});
