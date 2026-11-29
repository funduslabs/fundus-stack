import type { WebhookSubscription } from "./WebhookSubscription.ts";

/**
 * A new subscription and its signing secret, which is shown only now.
 */
export interface CreatedWebhookSubscription {
  /** The subscription as stored. */
  readonly subscription: WebhookSubscription;
  /** The plain signing secret, `whsec_…`. */
  readonly secret: string;
}
