import type { WebhookSubscription } from "./WebhookSubscription.ts";

/**
 * A subscription after a rotation and its new secret, shown only now.
 */
export interface RotatedWebhookSecret {
  /** The subscription as stored. */
  readonly subscription: WebhookSubscription;
  /** The new plain signing secret, `whsec_…`. */
  readonly secret: string;
}
