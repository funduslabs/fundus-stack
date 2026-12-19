import type { z } from "zod";
import type { getWebhookDeliveryPathSchema } from "../schemas/getWebhookDeliveryPathSchema.ts";
import type { getWebhookDeliveryQuerySchema } from "../schemas/getWebhookDeliveryQuerySchema.ts";

/**
 * What `getWebhookDeliveryHandler` reads from the request.
 */
export interface IGetWebhookDeliveryRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getWebhookDeliveryPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getWebhookDeliveryQuerySchema>;
}
