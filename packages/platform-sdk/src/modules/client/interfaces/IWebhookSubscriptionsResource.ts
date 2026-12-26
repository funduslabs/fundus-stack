import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateWebhookSubscriptionArgs } from "./ICreateWebhookSubscriptionArgs.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IUpdateWebhookSubscriptionArgs } from "./IUpdateWebhookSubscriptionArgs.ts";
import type { IVersionedWebhookSubscription } from "./IVersionedWebhookSubscription.ts";
import type { IWebhookSecret } from "./IWebhookSecret.ts";
import type { IWebhookSubscription } from "./IWebhookSubscription.ts";
import type { IWebhookSubscriptionFilter } from "./IWebhookSubscriptionFilter.ts";

/**
 * The webhook subscriptions of the organisation, `/webhook-subscriptions`.
 * Every operation needs `platform.manage_webhooks`; without it lists are
 * empty and single subscriptions not found.
 */
export interface IWebhookSubscriptionsResource extends IListOperations<
  ISortedListSelection<IWebhookSubscriptionFilter>,
  IWebhookSubscription
> {
  /** `GET /webhook-subscriptions/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedWebhookSubscription, IApiError>>;
  /**
   * `POST /webhook-subscriptions`: the subscription and its signing secret,
   * shown only now. Sent without `Idempotency-Key`, so the platform keeps no
   * copy of the secret for replays.
   */
  readonly create: (
    input: ICreateWebhookSubscriptionArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IWebhookSecret, IApiError>>;
  /** `PATCH /webhook-subscriptions/{id}` with `If-Match`: changes, disables or enables it. */
  readonly update: (
    id: string,
    input: IUpdateWebhookSubscriptionArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedWebhookSubscription, IApiError>>;
  /**
   * `POST /webhook-subscriptions/{id}/rotate-secret`: a new signing secret,
   * shown only now; the old one keeps signing alongside for a while. Sent
   * without `Idempotency-Key`, like `create`.
   */
  readonly rotateSecret: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IWebhookSecret, IApiError>>;
  /** `DELETE /webhook-subscriptions/{id}` with `If-Match`: the subscription and its delivery log. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
