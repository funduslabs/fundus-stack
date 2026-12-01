import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getWebhookSubscription` (GET /webhook/subscriptions/{id}).
 */
export const getWebhookSubscriptionPathSchema = z.object({
  id: idSchema,
});
