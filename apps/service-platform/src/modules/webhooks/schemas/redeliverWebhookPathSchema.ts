import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `redeliverWebhook` (POST /webhook/deliveries/{id}/redeliver).
 */
export const redeliverWebhookPathSchema = z.object({
  id: idSchema,
});
