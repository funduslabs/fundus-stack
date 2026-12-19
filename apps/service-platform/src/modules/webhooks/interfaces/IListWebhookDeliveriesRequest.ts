import type { z } from "zod";
import type { listWebhookDeliveriesQuerySchema } from "../schemas/listWebhookDeliveriesQuerySchema.ts";

/**
 * What `listWebhookDeliveriesHandler` reads from the request.
 */
export interface IListWebhookDeliveriesRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listWebhookDeliveriesQuerySchema>;
}
