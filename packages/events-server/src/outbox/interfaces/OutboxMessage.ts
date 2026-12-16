import type { OutboxPayload } from "./OutboxPayload.ts";

/**
 * An outbox message a replica claimed and now works off.
 */
export interface OutboxMessage<TUpdate, TFilter> {
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** What it carries. */
  readonly payload: OutboxPayload<TUpdate, TFilter>;
  /** Attempts including this one. */
  readonly attempts: number;
}
