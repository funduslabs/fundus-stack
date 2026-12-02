import type { OutboxPayload } from "./OutboxPayload.ts";

/**
 * An outbox message a replica claimed and now works off. A type alias, so
 * it types the rows of a query.
 */
export type OutboxMessage<TUpdate, TFilter> = {
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message, `obx_…`. */
  readonly id: string;
  /** What it carries. */
  readonly payload: OutboxPayload<TUpdate, TFilter>;
  /** Attempts including this one. */
  readonly attempts: number;
};
