import type { IVersionedWebhookSubscription } from "./IVersionedWebhookSubscription.ts";

/** A subscription with the signing secret it was just given; the platform shows the secret only this once. */
export interface IWebhookSecret {
  /** The subscription with its `etag`. */
  readonly subscription: IVersionedWebhookSubscription;
  /** The new signing secret (`whsec_…`). */
  readonly secret: string;
}
