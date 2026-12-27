import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IDelegationId } from "../interfaces/IDelegationId.ts";
import { findDelegationById } from "../repositories/findDelegationById.ts";

/**
 * Reads one of the caller's delegations; another user's is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the delegation.
 * @returns The delegation, or why it cannot be read.
 */
export async function readDelegation(
  context: IRequestContext,
  input: IDelegationId,
): Promise<IResult<IDelegation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const delegation = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findDelegationById(transaction, input),
  });
  if (delegation === undefined) return err(notFoundError("The delegation"));
  return ok(delegation);
}
