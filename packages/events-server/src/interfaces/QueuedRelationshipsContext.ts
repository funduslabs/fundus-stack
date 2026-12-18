import type { OutboxExecute } from "./OutboxExecute.ts";
import type { OutboxMessage } from "./OutboxMessage.ts";

/** What `applyQueuedTenantRelationships` needs of the dispatcher. */
export interface QueuedRelationshipsContext<TUpdate, TFilter> {
  /** Runs a statement of the outbox. */
  readonly execute: OutboxExecute;
  /** The quoted name of the outbox table. */
  readonly table: string;
  /** How long a claim holds. */
  readonly leaseMs: number;
  /** Delivers one claimed message; tells whether it was delivered. */
  readonly dispatch: (message: OutboxMessage<TUpdate, TFilter>) => Promise<boolean>;
}
