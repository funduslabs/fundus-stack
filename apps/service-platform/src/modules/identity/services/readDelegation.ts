import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { findDelegationById } from "../repositories/findDelegationById.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one of the caller's delegations; another user's is `404`.
 */
export async function readDelegation(context: RequestContext, input: DelegationIdInput): Promise<Delegation> {
  const delegation = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => findDelegationById(transaction, input),
  });
  if (delegation === undefined) throw toHttpError(notFoundError("The delegation"));
  return delegation;
}
