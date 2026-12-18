/** Changes of a webhook subscription; attributes left out stay as they are. */
export interface IUpdateWebhookSubscriptionArgs {
  /** The `etag` of the subscription as last read; another change in between is a `412`. */
  readonly etag: string;
  readonly url?: string;
  readonly eventTypes?: readonly string[];
  readonly description?: string;
  /** `disabled` stops deliveries (`disabledReason: manual`); `active` starts them again. */
  readonly status?: "active" | "disabled";
}
