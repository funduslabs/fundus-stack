/**
 * The outcome of one delivery attempt as stored.
 */
export interface DeliveryAttemptRecord {
  /** Id of the delivery, to a tenant subscription or to a product. */
  readonly deliveryId: string;
  /** Status after the attempt. */
  readonly status: "succeeded" | "failed" | "dead";
  /** HTTP status of the answer, or null when there was none. */
  readonly responseStatus: number | null;
  /** Why the attempt failed, or null. */
  readonly error: string | null;
  /** When the next attempt is due; null when none follows. */
  readonly nextAttemptAt: Date | null;
}
