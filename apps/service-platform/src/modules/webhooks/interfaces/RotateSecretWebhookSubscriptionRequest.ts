import type { z } from "zod";
import type { rotateSecretWebhookSubscriptionPathSchema } from "../schemas/rotateSecretWebhookSubscriptionPathSchema.ts";
import type { rotateSecretWebhookSubscriptionHeadersSchema } from "../schemas/rotateSecretWebhookSubscriptionHeadersSchema.ts";

/**
 * What `rotateSecretWebhookSubscriptionHandler` reads from the request.
 */
export interface RotateSecretWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof rotateSecretWebhookSubscriptionPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof rotateSecretWebhookSubscriptionHeadersSchema>;
}
