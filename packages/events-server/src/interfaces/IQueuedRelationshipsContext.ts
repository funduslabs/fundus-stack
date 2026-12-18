import type { IOutboxExecute } from "./IOutboxExecute.ts";
import type { IOutboxMessage } from "./IOutboxMessage.ts";

/** What `applyQueuedTenantRelationships` needs of the dispatcher. */
export interface IQueuedRelationshipsContext<TUpdate, TFilter> {
  /** Runs a statement of the outbox. */
  readonly execute: IOutboxExecute;
  /** The quoted name of the outbox table. */
  readonly table: string;
  /** How long a claim holds. */
  readonly leaseMs: number;
  /** Delivers one claimed message; tells whether it was delivered. */
  readonly dispatch: (message: IOutboxMessage<TUpdate, TFilter>) => Promise<boolean>;
}
