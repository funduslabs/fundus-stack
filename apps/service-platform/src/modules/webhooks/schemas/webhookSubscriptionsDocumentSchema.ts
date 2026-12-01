import { z } from "zod";
import { webhookSubscriptionsSchema } from "./webhookSubscriptionsSchema.ts";

/**
 * The OpenAPI component `WebhookSubscriptionsDocument`.
 */
export const webhookSubscriptionsDocumentSchema = z.object({
  data: webhookSubscriptionsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
