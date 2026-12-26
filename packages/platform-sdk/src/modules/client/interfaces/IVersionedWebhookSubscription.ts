import type { IWebhookSubscription } from "./IWebhookSubscription.ts";

/** A webhook subscription read on its own, with the `ETag` that changing or deleting it needs. */
export type IVersionedWebhookSubscription = IWebhookSubscription & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
