/**
 * The key of a delivered event in the fake platform's state: an event is
 * delivered once per tenant and `Idempotency-Key`.
 *
 * @param tenantId - The tenant the event was delivered to.
 * @param idempotencyKey - The `Idempotency-Key` header the event was delivered with.
 * @returns A string that is equal for two deliveries exactly when both values are.
 */
export function receivedEventKeyOf(tenantId: string, idempotencyKey: string): string {
  return JSON.stringify([tenantId, idempotencyKey]);
}
