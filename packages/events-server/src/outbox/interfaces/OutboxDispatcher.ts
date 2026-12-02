import type { PollingWorker } from "../../workers/interfaces/PollingWorker.ts";
import type { TenantOutboxInput } from "./TenantOutboxInput.ts";

/**
 * Works off an outbox (`createOutboxDispatcher`).
 */
export interface OutboxDispatcher {
  /** Claims one batch of due messages and delivers them in commit order; returns how many it claimed. */
  readonly dispatchBatch: () => Promise<number>;
  /**
   * Applies the relationship changes a tenant's state change queued right
   * after its commit, so the next request is authorised with them; waits
   * up to two seconds for those another replica holds. What fails stays
   * for the dispatcher. Never throws.
   */
  readonly applyQueuedRelationships: (input: TenantOutboxInput) => Promise<void>;
  /** Deletes `processed` messages older than the retention; returns how many. */
  readonly purgeProcessed: () => Promise<number>;
  /** Starts this replica's loop: batches until none is due, purging now and then, then waits. */
  readonly start: () => PollingWorker;
}
