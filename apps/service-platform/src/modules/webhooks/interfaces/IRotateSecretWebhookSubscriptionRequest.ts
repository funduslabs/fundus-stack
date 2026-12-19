import type { z } from "zod";
import type { rotateSecretWebhookSubscriptionPathSchema } from "../schemas/rotateSecretWebhookSubscriptionPathSchema.ts";
import type { rotateSecretWebhookSubscriptionHeadersSchema } from "../schemas/rotateSecretWebhookSubscriptionHeadersSchema.ts";

/**
 * What `rotateSecretWebhookSubscriptionHandler` reads from the request.
 */
export interface IRotateSecretWebhookSubscriptionRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof rotateSecretWebhookSubscriptionPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof rotateSecretWebhookSubscriptionHeadersSchema>;
}
