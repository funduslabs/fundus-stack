import type { IVersionedWebhookSubscription } from "./IVersionedWebhookSubscription.ts";

/** A subscription with the signing secret it was just given; the platform shows the secret only this once. */
export interface IWebhookSecret {
  readonly subscription: IVersionedWebhookSubscription;
  /** The new signing secret (`whsec_…`). */
  readonly secret: string;
}
