import type { WebhookSubscription } from "./WebhookSubscription.ts";

/** A webhook subscription read on its own, with the `ETag` that changing or deleting it needs. */
export type VersionedWebhookSubscription = WebhookSubscription & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
