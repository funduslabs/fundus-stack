import type { z } from "zod";
import type { deleteWebhookSubscriptionPathSchema } from "../schemas/deleteWebhookSubscriptionPathSchema.ts";
import type { deleteWebhookSubscriptionHeadersSchema } from "../schemas/deleteWebhookSubscriptionHeadersSchema.ts";

/**
 * What `deleteWebhookSubscriptionHandler` reads from the request.
 */
export interface IDeleteWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteWebhookSubscriptionPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteWebhookSubscriptionHeadersSchema>;
}
