import type { EventConsumer } from "../../../shared/outbox/index.ts";
import { markTenantReady } from "./markTenantReady.ts";

/**
 * Outbox consumer of `platform.tenant.created`: ends the setup of the
 * tenant when the request that created it could not (`completeTenantSetup`),
 * for example because SpiceDB was not reachable then. The dispatcher writes
 * the relationships of the tenant itself, so the consumer only looks:
 * it throws while relationship changes are still open, and the outbox
 * repeats the event with backoff.
 */
export const completeSetupOfCreatedTenant: EventConsumer = async (context, event) => {
  if (event.type !== "platform.tenant.created") return;
  const done = await markTenantReady(context, { tenantId: event.tenantId, waitForRelationships: true });
  if (!done) throw new Error(`The setup of tenant ${event.tenantId} is not complete yet.`);
};
