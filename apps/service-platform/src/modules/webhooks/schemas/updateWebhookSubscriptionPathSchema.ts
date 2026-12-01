import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateWebhookSubscription` (PATCH /webhook/subscriptions/{id}).
 */
export const updateWebhookSubscriptionPathSchema = z.object({
  id: idSchema,
});
