import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import type { CompleteTenantSetupInput } from "../interfaces/CompleteTenantSetupInput.ts";
import { markTenantReady } from "./markTenantReady.ts";

/**
 * Ends the setup of a tenant right after the request that created it: its
 * roles are written in the transaction that created the tenant, so what is
 * left is its relationships in SpiceDB. Applies what the outbox still holds
 * of them; only when that worked does the tenant become `active` and
 * `platform.tenant.ready` is emitted (`markTenantReady`). Returns whether
 * the tenant is set up. Must not run inside an outbox consumer, because
 * `applyQueuedRelationships` waits for messages of the consumer's own batch.
 */
export async function completeTenantSetup(
  context: ApplicationContext,
  input: CompleteTenantSetupInput,
): Promise<boolean> {
  const { tenantId } = input;
  const outcome = await applyQueuedRelationships(context, { tenantId });
  if (!outcome.applied) return false;
  return markTenantReady(context, { tenantId, waitForRelationships: false });
}
