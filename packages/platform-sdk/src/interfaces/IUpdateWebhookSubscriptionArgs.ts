/** Changes of a webhook subscription; attributes left out stay as they are. */
export interface IUpdateWebhookSubscriptionArgs {
  /** The `etag` of the subscription as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new endpoint that receives the deliveries. */
  readonly url?: string;
  /** The new event types, namespaces or `*` that are delivered; replaces the old list. */
  readonly eventTypes?: readonly string[];
  /** The new free-text description of the subscription. */
  readonly description?: string;
  /** `disabled` stops deliveries (`disabledReason: manual`); `active` starts them again. */
  readonly status?: "active" | "disabled";
}
