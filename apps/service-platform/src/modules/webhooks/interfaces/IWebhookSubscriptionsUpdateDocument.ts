import type { z } from "zod";
import type { webhookSubscriptionsUpdateDocumentSchema } from "../schemas/webhookSubscriptionsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `WebhookSubscriptionsUpdateDocument`, as its zod schema outputs it.
 */
export type IWebhookSubscriptionsUpdateDocument = z.infer<typeof webhookSubscriptionsUpdateDocumentSchema>;
