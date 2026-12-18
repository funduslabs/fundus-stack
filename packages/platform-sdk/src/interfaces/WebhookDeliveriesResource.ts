import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IdempotentRequestOptions } from "./IdempotentRequestOptions.ts";
import type { IListOperations } from "@fundusstack/api-client";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { WebhookDelivery } from "./WebhookDelivery.ts";
import type { WebhookDeliveryFilter } from "./WebhookDeliveryFilter.ts";

/**
 * The delivery log of the organisation's webhooks, `/webhook-deliveries`,
 * kept for the platform's retention (30 days by default), newest first.
 * Every operation needs `platform.manage_webhooks`.
 */
export interface WebhookDeliveriesResource extends IListOperations<
  ISortedListSelection<WebhookDeliveryFilter>,
  WebhookDelivery
> {
  /** `GET /webhook-deliveries/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<WebhookDelivery, IApiError>>;
  /**
   * `POST /webhook-deliveries/{id}/redeliver`: a new delivery of the same
   * event with the same `webhook-id`; `409` `subscription_disabled` while
   * the subscription is disabled.
   */
  readonly redeliver: (
    id: string,
    options?: IdempotentRequestOptions,
  ) => Promise<IResult<WebhookDelivery, IApiError>>;
}
