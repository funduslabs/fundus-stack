import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CreateWebhookSubscriptionInput } from "./CreateWebhookSubscriptionInput.ts";
import type { IListOperations } from "@fundusstack/api-client";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { UpdateWebhookSubscriptionInput } from "./UpdateWebhookSubscriptionInput.ts";
import type { VersionedWebhookSubscription } from "./VersionedWebhookSubscription.ts";
import type { WebhookSecret } from "./WebhookSecret.ts";
import type { WebhookSubscription } from "./WebhookSubscription.ts";
import type { WebhookSubscriptionFilter } from "./WebhookSubscriptionFilter.ts";

/**
 * The webhook subscriptions of the organisation, `/webhook-subscriptions`.
 * Every operation needs `platform.manage_webhooks`; without it lists are
 * empty and single subscriptions not found.
 */
export interface WebhookSubscriptionsResource extends IListOperations<
  ISortedListSelection<WebhookSubscriptionFilter>,
  WebhookSubscription
> {
  /** `GET /webhook-subscriptions/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedWebhookSubscription, IApiError>>;
  /**
   * `POST /webhook-subscriptions`: the subscription and its signing secret,
   * shown only now. Sent without `Idempotency-Key`, so the platform keeps no
   * copy of the secret for replays.
   */
  readonly create: (
    input: CreateWebhookSubscriptionInput,
    options?: IRequestSettings,
  ) => Promise<IResult<WebhookSecret, IApiError>>;
  /** `PATCH /webhook-subscriptions/{id}` with `If-Match`: changes, disables or enables it. */
  readonly update: (
    id: string,
    input: UpdateWebhookSubscriptionInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedWebhookSubscription, IApiError>>;
  /**
   * `POST /webhook-subscriptions/{id}/rotate-secret`: a new signing secret,
   * shown only now; the old one keeps signing alongside for a while. Sent
   * without `Idempotency-Key`, like `create`.
   */
  readonly rotateSecret: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<WebhookSecret, IApiError>>;
  /** `DELETE /webhook-subscriptions/{id}` with `If-Match`: the subscription and its delivery log. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
