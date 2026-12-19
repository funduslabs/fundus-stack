import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IWebhookDelivery } from "./IWebhookDelivery.ts";

/**
 * Deliveries whose subscriptions are to be included.
 */
export interface IIncludedSubscriptionsOfArgs {
  /** The open tenant transaction. */
  readonly transaction: ITenantTransaction;
  /** The deliveries shown. */
  readonly deliveries: readonly IWebhookDelivery[];
}
