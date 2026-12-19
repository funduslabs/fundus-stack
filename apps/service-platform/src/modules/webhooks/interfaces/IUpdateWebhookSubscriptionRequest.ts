import type { z } from "zod";
import type { updateWebhookSubscriptionPathSchema } from "../schemas/updateWebhookSubscriptionPathSchema.ts";
import type { updateWebhookSubscriptionHeadersSchema } from "../schemas/updateWebhookSubscriptionHeadersSchema.ts";
import type { webhookSubscriptionsUpdateDocumentSchema } from "../schemas/webhookSubscriptionsUpdateDocumentSchema.ts";

/**
 * What `updateWebhookSubscriptionHandler` reads from the request.
 */
export interface IUpdateWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateWebhookSubscriptionPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateWebhookSubscriptionHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof webhookSubscriptionsUpdateDocumentSchema>;
}
