import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { findDelegationById } from "../repositories/findDelegationById.ts";

/**
 * Reads one of the caller's delegations; another user's is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the delegation.
 * @returns The delegation, or why it cannot be read.
 */
export async function readDelegation(
  context: RequestContext,
  input: DelegationIdInput,
): Promise<IResult<Delegation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const delegation = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findDelegationById(transaction, input),
  });
  if (delegation === undefined) return err(notFoundError("The delegation"));
  return ok(delegation);
}
