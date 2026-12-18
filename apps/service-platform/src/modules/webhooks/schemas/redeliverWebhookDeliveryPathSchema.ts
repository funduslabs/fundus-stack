import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `redeliverWebhookDelivery` (POST /webhook-deliveries/{id}/redeliver).
 */
export const redeliverWebhookDeliveryPathSchema = z.object({
  id: idSchema,
});
