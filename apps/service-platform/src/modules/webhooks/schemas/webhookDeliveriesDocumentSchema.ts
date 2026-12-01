import { z } from "zod";
import { webhookDeliveriesSchema } from "./webhookDeliveriesSchema.ts";

/**
 * The OpenAPI component `WebhookDeliveriesDocument`.
 */
export const webhookDeliveriesDocumentSchema = z.object({
  data: webhookDeliveriesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
