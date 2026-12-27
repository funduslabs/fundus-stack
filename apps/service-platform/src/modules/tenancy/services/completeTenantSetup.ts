import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import type { ICompleteTenantSetupArgs } from "../interfaces/ICompleteTenantSetupArgs.ts";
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
 * @param context - The logger and span of the work.
 * @param input - The tenant.
 * @returns Whether the tenant is set up, or why marking it failed.
 */
export async function completeTenantSetup(
  context: IWorkContext,
  input: ICompleteTenantSetupArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { tenantId } = input;
  const outcome = await applyQueuedRelationships(context, { tenantId });
  if (!outcome.isApplied) return ok(false);
  return markTenantReady(context, { tenantId, shouldWaitForRelationships: false });
}
