import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getWebhookDelivery` (GET /webhook/deliveries/{id}).
 */
export const getWebhookDeliveryPathSchema = z.object({
  id: idSchema,
});
