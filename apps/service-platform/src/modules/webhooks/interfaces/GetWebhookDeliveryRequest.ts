import type { z } from "zod";
import type { getWebhookDeliveryPathSchema } from "../schemas/getWebhookDeliveryPathSchema.ts";
import type { getWebhookDeliveryQuerySchema } from "../schemas/getWebhookDeliveryQuerySchema.ts";

/**
 * What `getWebhookDeliveryHandler` reads from the request.
 */
export interface GetWebhookDeliveryRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getWebhookDeliveryPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getWebhookDeliveryQuerySchema>;
}
