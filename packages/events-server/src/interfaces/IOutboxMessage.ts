import type { IOutboxPayload } from "./IOutboxPayload.ts";

/**
 * An outbox message a replica claimed and now works off.
 */
export interface IOutboxMessage<TUpdate, TFilter> {
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** What it carries. */
  readonly payload: IOutboxPayload<TUpdate, TFilter>;
  /** Attempts including this one. */
  readonly attempts: number;
}
