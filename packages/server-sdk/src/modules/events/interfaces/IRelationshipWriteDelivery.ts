/**
 * Queued relationship updates to apply.
 */
export interface IRelationshipWriteDelivery<TUpdate> {
  /** Tenant of the state change; the updates belong to it alone. */
  readonly tenantId: string;
  /** Id of the outbox message, usable as idempotency key. */
  readonly messageId: string;
  /** The updates, applied atomically. */
  readonly updates: readonly TUpdate[];
  /** The product's resource the ZedToken belongs to, as queued. */
  readonly resource?: string;
}
