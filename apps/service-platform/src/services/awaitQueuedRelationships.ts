import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { applyQueuedRelationships } from "../repositories/applyQueuedRelationships.ts";
import { countOpenRelationships } from "../repositories/countOpenRelationships.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";

/**
 * Waits until the relationship changes queued for a tenant are applied, for
 * a step at the start of a replica. A request waits at most two seconds
 * (`applyQueuedRelationships`); a replica that starts while others apply a
 * long queue of the same tenant one change after the other keeps waiting as
 * long as the queue gets shorter. `false` once a wait ends without progress:
 * SpiceDB fails, or a change waits in backoff.
 */
export async function awaitQueuedRelationships(
  context: ApplicationContext,
  tenantId: string,
): Promise<boolean> {
  let open = Number.POSITIVE_INFINITY;
  for (;;) {
    if ((await applyQueuedRelationships(context, { tenantId })).applied) return true;
    const left = await withTenantTransaction(context, { tenantId, work: countOpenRelationships });
    if (left >= open) return false;
    open = left;
  }
}
