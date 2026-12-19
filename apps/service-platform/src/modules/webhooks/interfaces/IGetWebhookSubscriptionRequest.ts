import type { z } from "zod";
import type { getWebhookSubscriptionPathSchema } from "../schemas/getWebhookSubscriptionPathSchema.ts";
import type { getWebhookSubscriptionQuerySchema } from "../schemas/getWebhookSubscriptionQuerySchema.ts";

/**
 * What `getWebhookSubscriptionHandler` reads from the request.
 */
export interface IGetWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getWebhookSubscriptionPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getWebhookSubscriptionQuerySchema>;
}
