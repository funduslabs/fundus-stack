import type { z } from "zod";
import type { listWebhookDeliveriesQuerySchema } from "../schemas/listWebhookDeliveriesQuerySchema.ts";

/**
 * What `listWebhookDeliveriesHandler` reads from the request.
 */
export interface ListWebhookDeliveriesRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listWebhookDeliveriesQuerySchema>;
}
