import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `deleteWebhookSubscription` (DELETE /webhook/subscriptions/{id}).
 */
export const deleteWebhookSubscriptionPathSchema = z.object({
  id: idSchema,
});
