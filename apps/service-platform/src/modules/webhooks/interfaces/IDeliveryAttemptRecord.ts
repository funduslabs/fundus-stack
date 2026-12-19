/**
 * The outcome of one delivery attempt as stored, recorded under the claim
 * that made it.
 */
export interface IDeliveryAttemptRecord {
  /** Id of the delivery. */
  readonly deliveryId: string;
  /** Token of the claim; the record is skipped when another claim holds the delivery. */
  readonly claimToken: string;
  /** Status after the attempt. */
  readonly status: "succeeded" | "failed" | "dead";
  /** HTTP status of the answer, or null when there was none. */
  readonly responseStatus: number | null;
  /** Why the attempt failed, or null. */
  readonly error: string | null;
  /** When the next attempt is due; null when none follows. */
  readonly nextAttemptAt: Date | null;
}
