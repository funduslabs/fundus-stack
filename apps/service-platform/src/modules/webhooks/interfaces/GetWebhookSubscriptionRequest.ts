import type { z } from "zod";
import type { getWebhookSubscriptionPathSchema } from "../schemas/getWebhookSubscriptionPathSchema.ts";
import type { getWebhookSubscriptionQuerySchema } from "../schemas/getWebhookSubscriptionQuerySchema.ts";

/**
 * What `getWebhookSubscriptionHandler` reads from the request.
 */
export interface GetWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getWebhookSubscriptionPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getWebhookSubscriptionQuerySchema>;
}
