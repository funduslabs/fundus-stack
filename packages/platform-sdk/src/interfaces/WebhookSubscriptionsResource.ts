import type { CreateWebhookSubscriptionInput } from "./CreateWebhookSubscriptionInput.ts";
import type { IdempotentRequestOptions } from "./IdempotentRequestOptions.ts";
import type { ListOperations } from "@funduslabs/api-client";
import type { RequestOptions } from "@funduslabs/api-client";
import type { SortedListInput } from "@funduslabs/api-client";
import type { UpdateWebhookSubscriptionInput } from "./UpdateWebhookSubscriptionInput.ts";
import type { VersionedWebhookSubscription } from "./VersionedWebhookSubscription.ts";
import type { WebhookSecret } from "./WebhookSecret.ts";
import type { WebhookSubscription } from "./WebhookSubscription.ts";
import type { WebhookSubscriptionFilter } from "./WebhookSubscriptionFilter.ts";

/**
 * The webhook subscriptions of the organisation, `/webhook/subscriptions`.
 * Every operation needs `platform.manage_webhooks`; without it lists are
 * empty and single subscriptions not found.
 */
export interface WebhookSubscriptionsResource extends ListOperations<
  SortedListInput<WebhookSubscriptionFilter>,
  WebhookSubscription
> {
  /** `GET /webhook/subscriptions/{id}`, with its `etag`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<VersionedWebhookSubscription>;
  /** `POST /webhook/subscriptions`: the subscription and its signing secret, shown only now. */
  readonly create: (
    input: CreateWebhookSubscriptionInput,
    options?: IdempotentRequestOptions,
  ) => Promise<WebhookSecret>;
  /** `PATCH /webhook/subscriptions/{id}` with `If-Match`: changes, disables or enables it. */
  readonly update: (
    id: string,
    input: UpdateWebhookSubscriptionInput,
    options?: RequestOptions,
  ) => Promise<VersionedWebhookSubscription>;
  /**
   * `POST /webhook/subscriptions/{id}/rotate-secret`: a new signing secret,
   * shown only now; the old one keeps signing alongside for a while.
   */
  readonly rotateSecret: (id: string, options?: IdempotentRequestOptions) => Promise<WebhookSecret>;
  /** `DELETE /webhook/subscriptions/{id}` with `If-Match`: the subscription and its delivery log. */
  readonly delete: (id: string, input: { readonly etag: string }, options?: RequestOptions) => Promise<void>;
}
