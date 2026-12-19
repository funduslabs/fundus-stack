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
  // A held change is delivered or claimable again once the lease it was claimed with has run out.
  const deadline = Date.now() + context.leaseMs + RELATIONSHIP_POLL_MS;
  for (;;) {
    const dispatched = await dispatchClaimed(context, tenantId);
    if (dispatched === undefined) return { isApplied: false };
    const outcome = await outcomeOf(context, tenantId, messageIds);
    if (outcome !== undefined) return outcome;
    if (dispatched > 0) continue;
    if (Date.now() > deadline) return { isApplied: false };
    await sleep(RELATIONSHIP_POLL_MS);
  }
}

/** Claims a batch of the tenant's relationship changes and delivers it; how many it claimed, `undefined` once one was not delivered. */
async function dispatchClaimed<TUpdate, TFilter>(
  context: IQueuedRelationshipsContext<TUpdate, TFilter>,
  tenantId: string,
): Promise<number | undefined> {
  const claim = { leaseMs: context.leaseMs, limit: RELATIONSHIP_BATCH };
  const claimed = await context.execute<IOutboxMessage<TUpdate, TFilter>>(
    claimTenantRelationshipsStatement(context.table, tenantId, claim),
  );
  for (const message of claimed) {
    if (!(await context.dispatch(message))) return undefined;
  }
  return claimed.length;
}

/** The outcome once it is settled: the requested messages are done, or no change is open or one is in backoff. */
async function outcomeOf<TUpdate, TFilter>(
  context: IQueuedRelationshipsContext<TUpdate, TFilter>,
  tenantId: string,
  messageIds: readonly string[],
): Promise<IQueuedRelationshipsOutcome | undefined> {
  const requested = await requestedOutcomeOf(context, tenantId, messageIds);
  if (requested !== undefined) return requested;
  const [open] = await context.execute<{ pending: number; isInBackoff: boolean }>(
    countOpenTenantRelationshipsStatement(context.table, tenantId),
  );
  if ((open?.pending ?? 0) === 0) return { isApplied: messageIds.length === 0 };
  return open?.isInBackoff === true ? { isApplied: false } : undefined;
}

/** The outcome of the requested messages once one is `dead` or all are `processed`. */
async function requestedOutcomeOf<TUpdate, TFilter>(
  context: IQueuedRelationshipsContext<TUpdate, TFilter>,
  tenantId: string,
  messageIds: readonly string[],
): Promise<IQueuedRelationshipsOutcome | undefined> {
  if (messageIds.length === 0) return undefined;
  const rows = await context.execute<{ id: string; status: string }>(
    messageStatusesStatement(context.table, tenantId, messageIds),
  );
  if (rows.some((row) => row.status === "dead")) return { isApplied: false };
  return rows.every((row) => row.status === "processed") ? { isApplied: true } : undefined;
}
