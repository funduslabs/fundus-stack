import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import type { CompleteTenantSetupInput } from "../interfaces/CompleteTenantSetupInput.ts";
import { markTenantReady } from "./markTenantReady.ts";

/**
 * Ends the setup of a tenant right after the request that created it: its
 * roles are written in the transaction that created the tenant, so what is
 * left is its relationships in SpiceDB. Applies what the outbox still holds
 * of them; only when that worked does the tenant become `active` and
 * `platform.tenant.ready` is emitted (`markTenantReady`). Must not run
 * inside an outbox consumer, because `applyQueuedRelationships` waits for
 * messages of the consumer's own batch.
 *
 * @param context - The application context.
 * @param input - The tenant.
 * @returns Whether the tenant is set up, or why marking it failed.
 */
export async function completeTenantSetup(
  context: ApplicationContext,
  input: CompleteTenantSetupInput,
): Promise<IResult<boolean, RequestError>> {
  const { tenantId } = input;
  const outcome = await applyQueuedRelationships(context, { tenantId });
  if (!outcome.applied) return ok(false);
  return markTenantReady(context, { tenantId, waitForRelationships: false });
}
