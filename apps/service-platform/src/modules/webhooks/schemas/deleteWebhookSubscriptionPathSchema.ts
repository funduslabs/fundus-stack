import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteWebhookSubscription` (DELETE /webhook-subscriptions/{id}).
 */
export const deleteWebhookSubscriptionPathSchema = z.object({
  id: idSchema,
});
