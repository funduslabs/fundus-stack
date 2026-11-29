/**
 * The outcome of one delivery attempt.
 */
export interface DeliveryAttempt {
  /** Id of the delivery, `whd_…`. */
  readonly deliveryId: string;
  /** `delivered` after a `2xx`, `failing` otherwise. */
  readonly status: "delivered" | "failing";
  /** HTTP status of the answer, or null when there was none. */
  readonly responseStatus: number | null;
  /** Why the attempt failed, or null. */
  readonly error: string | null;
}
