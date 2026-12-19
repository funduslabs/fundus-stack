/**
 * The key of a delivered event in the fake platform's state: an event is
 * delivered once per tenant and `Idempotency-Key`.
 */
export function receivedEventKeyOf(tenantId: string, idempotencyKey: string): string {
  return JSON.stringify([tenantId, idempotencyKey]);
}
