import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IRedeliverArgs } from "./IRedeliverArgs.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IWebhookDelivery } from "./IWebhookDelivery.ts";
import type { IWebhookDeliveryFilter } from "./IWebhookDeliveryFilter.ts";

/**
 * The delivery log of the organisation's webhooks, `/webhook-deliveries`,
 * kept for the platform's retention (30 days by default), newest first.
 * Every operation needs `platform.manage_webhooks`.
 */
export interface IWebhookDeliveriesResource extends IListOperations<
  ISortedListSelection<IWebhookDeliveryFilter>,
  IWebhookDelivery
> {
  /** `GET /webhook-deliveries/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IWebhookDelivery, IApiError>>;
  /**
   * `POST /webhook-deliveries/{id}/redeliver`: a new delivery of the same
   * event with the same `webhook-id`; `409` `subscription_disabled` while
   * the subscription is disabled.
   */
  readonly redeliver: (id: string, options?: IRedeliverArgs) => Promise<IResult<IWebhookDelivery, IApiError>>;
}
