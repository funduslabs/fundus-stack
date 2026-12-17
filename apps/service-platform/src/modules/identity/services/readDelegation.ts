import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { findDelegationById } from "../repositories/findDelegationById.ts";

/**
 * Reads one of the caller's delegations; another user's is `404`.
 */
export async function readDelegation(context: RequestContext, input: DelegationIdInput): Promise<Delegation> {
  const delegation = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => findDelegationById(transaction, input),
  });
  if (delegation === undefined) throw notFoundError("The delegation");
  return delegation;
}
