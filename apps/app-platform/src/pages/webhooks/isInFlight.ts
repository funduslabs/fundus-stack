/**
 * Whether a delivery's state still changes: a pending delivery is sent, a
 * failed one tried again.
 *
 * @param status The state of the delivery.
 * @returns `true` for `pending` and `failed`.
 */
export function isInFlight(status: string | undefined): boolean {
  return status === "pending" || status === "failed";
}
