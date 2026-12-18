import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `rotateSecretWebhookSubscription` (POST /webhook-subscriptions/{id}/rotate-secret).
 */
export const rotateSecretWebhookSubscriptionPathSchema = z.object({
  id: idSchema,
});
