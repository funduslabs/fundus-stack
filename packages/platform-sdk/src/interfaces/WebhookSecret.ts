import type { VersionedWebhookSubscription } from "./VersionedWebhookSubscription.ts";

/** A subscription with the signing secret it was just given; the platform shows the secret only this once. */
export interface WebhookSecret {
  readonly subscription: VersionedWebhookSubscription;
  /** The new signing secret (`whsec_…`). */
  readonly secret: string;
}
