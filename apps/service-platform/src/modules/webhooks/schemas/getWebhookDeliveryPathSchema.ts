import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getWebhookDelivery` (GET /webhook-deliveries/{id}).
 */
export const getWebhookDeliveryPathSchema = z.object({
  id: idSchema,
});
