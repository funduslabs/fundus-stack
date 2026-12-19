import type { IWebhookSubscription } from "./IWebhookSubscription.ts";

/**
 * A subscription after a rotation and its new secret, shown only now.
 */
export interface IRotatedWebhookSecret {
  /** The subscription as stored. */
  readonly subscription: IWebhookSubscription;
  /** The new plain signing secret, `whsec_…`. */
  readonly secret: string;
}
