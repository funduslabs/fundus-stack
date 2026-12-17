import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `rotateWebhookSecret` (POST /webhook/subscriptions/{id}/rotate-secret).
 */
export const rotateWebhookSecretPathSchema = z.object({
  id: idSchema,
});
