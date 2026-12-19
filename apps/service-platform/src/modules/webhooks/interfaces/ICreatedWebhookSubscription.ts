import type { IWebhookSubscription } from "./IWebhookSubscription.ts";

/**
 * A new subscription and its signing secret, which is shown only now.
 */
export interface ICreatedWebhookSubscription {
  /** The subscription as stored. */
  readonly subscription: IWebhookSubscription;
  /** The plain signing secret, `whsec_…`. */
  readonly secret: string;
}
