import { err, ok } from "@fundusstack/platform-sdk/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { internalError } from "../../../services/internalError.ts";
import { markTenantReady } from "./markTenantReady.ts";

/**
 * Outbox consumer of `platform.tenant.created`: ends the setup of the
 * tenant when the request that created it could not (`completeTenantSetup`),
 * for example because SpiceDB was not reachable then. The dispatcher may
 * deliver the event while the relationships queued before it are still
 * pending, as it takes them one after the other; the attempt then fails and
 * the outbox repeats the event with backoff while the relationships are
 * applied in queue order. It does not apply them itself
 * (`applyQueuedRelationships`), since they may be in the consumer's own
 * batch, which the wait would hold up for a whole lease.
 *
 * @param context - The logger and span of the work.
 * @param event - The event the outbox works off.
 * @returns Nothing, or why the setup is not complete yet.
 */
export const completeSetupOfCreatedTenant: IEventConsumer = async (context, event) => {
  if (event.type !== "platform.tenant.created") return ok(undefined);
  const { tenantId } = event;
  const ready = await markTenantReady(context, { tenantId, shouldWaitForRelationships: true });
  if (!ready.isOk) return ready;
  return ready.value
    ? ok(undefined)
    : err(internalError(`The setup of tenant ${tenantId} is not complete yet.`));
};
