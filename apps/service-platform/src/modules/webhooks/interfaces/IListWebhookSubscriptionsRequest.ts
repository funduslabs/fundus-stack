import type { z } from "zod";
import type { listWebhookSubscriptionsQuerySchema } from "../schemas/listWebhookSubscriptionsQuerySchema.ts";

/**
 * What `listWebhookSubscriptionsHandler` reads from the request.
 */
export interface IListWebhookSubscriptionsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listWebhookSubscriptionsQuerySchema>;
}
