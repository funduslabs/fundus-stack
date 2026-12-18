import { setTimeout as sleep } from "node:timers/promises";
import { RELATIONSHIP_BATCH } from "../constants/RELATIONSHIP_BATCH.ts";
import { RELATIONSHIP_POLL_MS } from "../constants/RELATIONSHIP_POLL_MS.ts";
import { RELATIONSHIP_WAIT_MS } from "../constants/RELATIONSHIP_WAIT_MS.ts";
import type { OutboxMessage } from "../interfaces/OutboxMessage.ts";
import type { QueuedRelationshipsContext } from "../interfaces/QueuedRelationshipsContext.ts";
import type { QueuedRelationshipsOutcome } from "../interfaces/QueuedRelationshipsOutcome.ts";
import { claimTenantRelationshipsStatement } from "./claimTenantRelationshipsStatement.ts";
import { countOpenTenantRelationshipsStatement } from "./countOpenTenantRelationshipsStatement.ts";
import { messageStatusesStatement } from "./messageStatusesStatement.ts";

/**
 * Applies the queued relationship changes of a tenant; a failure of the database rejects.
 *
 * @param context - Statements, table, lease and the dispatch of one message.
 * @param tenantId - The tenant whose relationship messages are applied.
 * @param messageIds - The messages that must be processed; empty to apply whatever is open.
 * @returns Whether the changes were applied.
 */
export async function applyQueuedTenantRelationships<TUpdate, TFilter>(
  context: QueuedRelationshipsContext<TUpdate, TFilter>,
  tenantId: string,
  messageIds: readonly string[],
): Promise<QueuedRelationshipsOutcome> {
  const { execute, table, leaseMs, dispatch } = context;
  const deadline = Date.now() + RELATIONSHIP_WAIT_MS;
  for (;;) {
    const claim = { leaseMs, limit: RELATIONSHIP_BATCH };
    const claimed = await execute<OutboxMessage<TUpdate, TFilter>>(
      claimTenantRelationshipsStatement(table, tenantId, claim),
    );
    for (const message of claimed) {
      if (!(await dispatch(message))) return { applied: false };
    }
    if (messageIds.length > 0) {
      const rows = await execute<{ id: string; status: string }>(
        messageStatusesStatement(table, tenantId, messageIds),
      );
      if (rows.some((row) => row.status === "dead")) return { applied: false };
      if (rows.every((row) => row.status === "processed")) return { applied: true };
    }
    const [open] = await execute<{ pending: number; inBackoff: boolean }>(
      countOpenTenantRelationshipsStatement(table, tenantId),
    );
    if ((open?.pending ?? 0) === 0) return { applied: messageIds.length === 0 };
    if (open?.inBackoff === true) return { applied: false };
    if (claimed.length > 0) continue;
    if (Date.now() > deadline) return { applied: false };
    await sleep(RELATIONSHIP_POLL_MS);
  }
}
