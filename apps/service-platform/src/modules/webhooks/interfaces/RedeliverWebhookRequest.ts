import type { z } from "zod";
import type { redeliverWebhookPathSchema } from "../schemas/redeliverWebhookPathSchema.ts";
import type { redeliverWebhookHeadersSchema } from "../schemas/redeliverWebhookHeadersSchema.ts";

/**
 * What `redeliverWebhookHandler` reads from the request.
 */
export interface RedeliverWebhookRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof redeliverWebhookPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof redeliverWebhookHeadersSchema>;
}
