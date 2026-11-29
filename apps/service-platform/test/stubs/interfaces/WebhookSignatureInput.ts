import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * What `verifyWebhookSignature` checks.
 */
export interface WebhookSignatureInput {
  /** The subscription's signing secret, `whsec_<base64>`. */
  readonly secret: string;
  /** The delivery to check. */
  readonly delivery: WebhookDelivery;
  /** How far the `webhook-timestamp` may be from now, in seconds (default 300). */
  readonly toleranceSeconds?: number;
}
