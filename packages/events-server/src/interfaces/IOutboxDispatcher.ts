import type { IPollingWorker } from "./IPollingWorker.ts";
import type { IQueuedRelationshipsOutcome } from "./IQueuedRelationshipsOutcome.ts";
import type { IApplyQueuedRelationshipsArgs } from "./IApplyQueuedRelationshipsArgs.ts";

/**
 * Works off an outbox (`createOutboxDispatcher`).
 */
export interface IOutboxDispatcher {
  /** Claims one batch of due messages and delivers them in queue order (`position`); returns how many it claimed. */
  readonly dispatchBatch: () => Promise<number>;
  /**
   * Applies the relationship changes a tenant's state change queued right
   * after its commit, in queue order, so the next request is authorised
   * with them; waits for those another replica holds until it delivered
   * them or their lease ran out, then claims them itself.
   * What fails stays for the dispatcher. Never throws; tells whether
   * everything was applied.
   */
  readonly applyQueuedRelationships: (
    input: IApplyQueuedRelationshipsArgs,
  ) => Promise<IQueuedRelationshipsOutcome>;
  /** Deletes `processed` messages older than the retention; returns how many. */
  readonly purgeProcessed: () => Promise<number>;
  /** Starts this replica's loop: batches until none is due, then waits; purges at most once a minute. */
  readonly start: () => IPollingWorker;
}
