/**
 * Names the tenant whose outbox messages to work off.
 */
export interface TenantOutboxInput {
  /** The tenant of the state change that queued them. */
  readonly tenantId: string;
}
