import type { z } from "zod";
import type { redeliverWebhookDeliveryPathSchema } from "../schemas/redeliverWebhookDeliveryPathSchema.ts";
import type { redeliverWebhookDeliveryHeadersSchema } from "../schemas/redeliverWebhookDeliveryHeadersSchema.ts";

/**
 * What `redeliverWebhookDeliveryHandler` reads from the request.
 */
export interface IRedeliverWebhookDeliveryRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof redeliverWebhookDeliveryPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof redeliverWebhookDeliveryHeadersSchema>;
}
