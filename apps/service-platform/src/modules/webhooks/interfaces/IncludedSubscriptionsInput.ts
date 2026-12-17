import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * Deliveries whose subscriptions are to be included.
 */
export interface IncludedSubscriptionsInput {
  /** The open tenant transaction. */
  readonly transaction: TenantTransaction;
  /** The deliveries shown. */
  readonly deliveries: readonly WebhookDelivery[];
}
