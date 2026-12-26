/**
 * A new outbox message.
 */
export interface IOutboxMessageRow {
  /** Tenant of the state change. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** What it carries, stored as `jsonb`. */
  readonly payload: unknown;
}
