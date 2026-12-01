import type { DeliveryAttemptRecord } from "./DeliveryAttemptRecord.ts";

/**
 * The outcome of one attempt of a delivery to a product, recorded under
 * the claim that made it.
 */
export interface ProductAttemptRecord extends DeliveryAttemptRecord {
  /** Token of the claim; the record is skipped when another claim holds the delivery. */
  readonly claimToken: string;
}
