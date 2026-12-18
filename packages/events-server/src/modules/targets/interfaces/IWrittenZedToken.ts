/**
 * The ZedToken of a relationship change the platform applied, for the
 * product to store with its resource (ADR G-0011 §7.4.9).
 */
export interface IWrittenZedToken {
  /** Tenant of the change. */
  readonly tenantId: string;
  /** Id of the outbox message. */
  readonly messageId: string;
  /** The product's resource, as queued with the change. */
  readonly resource?: string;
  /** The `Fundus-ZedToken` of the write. */
  readonly zedToken: string;
}
