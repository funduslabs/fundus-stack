import type { OutboxPayload } from "./OutboxPayload.ts";

/**
 * An outbox message a replica claimed and now works off. A type alias, so
 * it can type the rows of a raw query.
 */
export type ClaimedOutboxMessage = {
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** What it carries. */
  readonly payload: OutboxPayload;
  /** Attempts including this one. */
  readonly attempts: number;
};
