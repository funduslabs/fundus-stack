import { err, ok } from "@fundusstack/core";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import type { EventConsumer } from "../../../interfaces/EventConsumer.ts";
import { internalError } from "../../../services/internalError.ts";
import { markTenantReady } from "./markTenantReady.ts";

/**
 * Outbox consumer of `platform.tenant.created`: ends the setup of the
 * tenant when the request that created it could not (`completeTenantSetup`),
 * for example because SpiceDB was not reachable then. The dispatcher may
 * deliver the event while the relationships queued before it are still
 * pending, as it takes them one after the other; the consumer then writes
 * them itself (`applyQueuedRelationships`) instead of failing the attempt.
 * A relationship message of the consumer's own batch is at worst waited
 * for until `applyQueuedRelationships` gives up (two seconds): the batch
 * holds one only when every relationship before it was worked off. It
 * fails only while they cannot be written, and the outbox repeats the
 * event with backoff.
 *
 * @param context - The logger and span of the work.
 * @param event - The event the outbox works off.
 * @returns Nothing, or why the setup is not complete yet.
 */
export const completeSetupOfCreatedTenant: EventConsumer = async (context, event) => {
  if (event.type !== "platform.tenant.created") return ok(undefined);
  const { tenantId } = event;
  const ready = await markTenantReady(context, { tenantId, waitForRelationships: true });
  if (!ready.isOk) return ready;
  if (ready.value) return ok(undefined);
  await applyQueuedRelationships(context, { tenantId });
  const done = await markTenantReady(context, { tenantId, waitForRelationships: true });
  if (!done.isOk) return done;
  return done.value
    ? ok(undefined)
    : err(internalError(`The setup of tenant ${tenantId} is not complete yet.`));
};
