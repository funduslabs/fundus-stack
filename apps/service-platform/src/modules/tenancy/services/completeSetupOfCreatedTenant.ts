import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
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
 * throws only while they cannot be written, and the outbox repeats the
 * event with backoff.
 */
export const completeSetupOfCreatedTenant: EventConsumer = async (context, event) => {
  if (event.type !== "platform.tenant.created") return;
  const { tenantId } = event;
  if (await markTenantReady(context, { tenantId, waitForRelationships: true })) return;
  await applyQueuedRelationships(context, { tenantId });
  const done = await markTenantReady(context, { tenantId, waitForRelationships: true });
  if (!done) throw new Error(`The setup of tenant ${tenantId} is not complete yet.`);
};
