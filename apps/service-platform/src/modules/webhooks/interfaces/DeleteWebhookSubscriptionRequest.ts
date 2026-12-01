import type { z } from "zod";
import type { deleteWebhookSubscriptionPathSchema } from "../schemas/deleteWebhookSubscriptionPathSchema.ts";
import type { deleteWebhookSubscriptionHeadersSchema } from "../schemas/deleteWebhookSubscriptionHeadersSchema.ts";

/**
 * What `deleteWebhookSubscriptionHandler` reads from the request.
 */
export interface DeleteWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteWebhookSubscriptionPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteWebhookSubscriptionHeadersSchema>;
}
