import type { z } from "zod";
import type { createWebhookSubscriptionHeadersSchema } from "../schemas/createWebhookSubscriptionHeadersSchema.ts";
import type { webhookSubscriptionsCreateDocumentSchema } from "../schemas/webhookSubscriptionsCreateDocumentSchema.ts";

/**
 * What `createWebhookSubscriptionHandler` reads from the request.
 */
export interface CreateWebhookSubscriptionRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createWebhookSubscriptionHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof webhookSubscriptionsCreateDocumentSchema>;
}
