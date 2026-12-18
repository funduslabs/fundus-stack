import { setTimeout as sleep } from "node:timers/promises";
import { RELATIONSHIP_BATCH } from "../constants/RELATIONSHIP_BATCH.ts";
import { RELATIONSHIP_POLL_MS } from "../constants/RELATIONSHIP_POLL_MS.ts";
import type { IOutboxMessage } from "../interfaces/IOutboxMessage.ts";
import type { IQueuedRelationshipsContext } from "../interfaces/IQueuedRelationshipsContext.ts";
import type { IQueuedRelationshipsOutcome } from "../interfaces/IQueuedRelationshipsOutcome.ts";
import { claimTenantRelationshipsStatement } from "./claimTenantRelationshipsStatement.ts";
import { countOpenTenantRelationshipsStatement } from "./countOpenTenantRelationshipsStatement.ts";
import { messageStatusesStatement } from "./messageStatusesStatement.ts";

/**
 * Applies the queued relationship changes of a tenant; a failure of the database rejects.
 * A change another replica holds, for example in a batch behind slow events,
 * is waited for until that replica has delivered it or its lease
 * (`leaseMs`) has run out, after which this call claims it itself: a
 * replica renews a lease only right before it delivers the change. A change
 * that failed (backoff or `dead`) ends the wait at once.
 *
 * @param context - Statements, table, lease and the dispatch of one message.
 * @param tenantId - The tenant whose relationship messages are applied.
 * @param messageIds - The messages that must be processed; empty to apply whatever is open.
 * @returns Whether the changes were applied.
 */
export async function applyQueuedTenantRelationships<TUpdate, TFilter>(
  context: IQueuedRelationshipsContext<TUpdate, TFilter>,
  tenantId: string,
  messageIds: readonly string[],
): Promise<IQueuedRelationshipsOutcome> {
  const { execute, table, leaseMs, dispatch } = context;
  // A held change is delivered or claimable again once the lease it was claimed with has run out.
  const deadline = Date.now() + leaseMs + RELATIONSHIP_POLL_MS;
  for (;;) {
    const claim = { leaseMs, limit: RELATIONSHIP_BATCH };
    const claimed = await execute<IOutboxMessage<TUpdate, TFilter>>(
      claimTenantRelationshipsStatement(table, tenantId, claim),
    );
    for (const message of claimed) {
      if (!(await dispatch(message))) return { isApplied: false };
    }
    if (messageIds.length > 0) {
      const rows = await execute<{ id: string; status: string }>(
        messageStatusesStatement(table, tenantId, messageIds),
      );
      if (rows.some((row) => row.status === "dead")) return { isApplied: false };
      if (rows.every((row) => row.status === "processed")) return { isApplied: true };
    }
    const [open] = await execute<{ pending: number; isInBackoff: boolean }>(
      countOpenTenantRelationshipsStatement(table, tenantId),
    );
    if ((open?.pending ?? 0) === 0) return { isApplied: messageIds.length === 0 };
    if (open?.isInBackoff === true) return { isApplied: false };
    if (claimed.length > 0) continue;
    if (Date.now() > deadline) return { isApplied: false };
    await sleep(RELATIONSHIP_POLL_MS);
  }
}
