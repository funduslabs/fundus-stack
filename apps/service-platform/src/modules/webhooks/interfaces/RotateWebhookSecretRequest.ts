import type { z } from "zod";
import type { rotateWebhookSecretPathSchema } from "../schemas/rotateWebhookSecretPathSchema.ts";
import type { rotateWebhookSecretHeadersSchema } from "../schemas/rotateWebhookSecretHeadersSchema.ts";

/**
 * What `rotateWebhookSecretHandler` reads from the request.
 */
export interface RotateWebhookSecretRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof rotateWebhookSecretPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof rotateWebhookSecretHeadersSchema>;
}
