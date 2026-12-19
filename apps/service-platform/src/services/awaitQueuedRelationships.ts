import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { applyQueuedRelationships } from "../repositories/applyQueuedRelationships.ts";
import { countOpenRelationships } from "../repositories/countOpenRelationships.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";

/**
 * Waits until the relationship changes queued for a tenant are applied, for
 * a step at the start of a replica. A request waits at most one outbox
 * lease (`applyQueuedRelationships`); a replica that starts while others apply a
 * long queue of the same tenant one change after the other keeps waiting as
 * long as the queue gets shorter. `false` once a wait ends without progress:
 * SpiceDB fails, or a change waits in backoff.
 *
 * @param context - The work context with the database and SpiceDB.
 * @param tenantId - The tenant whose queued changes are awaited.
 * @returns `true` once the queue is applied, `false` when a wait ends without progress.
 */
export async function awaitQueuedRelationships(context: IWorkContext, tenantId: string): Promise<boolean> {
  let open = Number.POSITIVE_INFINITY;
  for (;;) {
    if ((await applyQueuedRelationships(context, { tenantId })).isApplied) return true;
    const left = await withTenantTransaction(context, { tenantId, work: countOpenRelationships });
    if (left >= open) return false;
    open = left;
  }
}
