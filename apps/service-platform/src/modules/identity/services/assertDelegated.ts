import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { AUTHORIZATION_CONSISTENCY } from "../../../constants/AUTHORIZATION_CONSISTENCY.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAssertDelegatedArgs } from "../interfaces/IAssertDelegatedArgs.ts";
import { findDelegation } from "../repositories/findDelegation.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Refuses (`invalid_grant`) a call a service wants to make for a user
 * unless SpiceDB holds a delegation from that user to the service account
 * of the service (policy § 9.7 (2), § 9.8 (4)): one SpiceDB bulk check that
 * the service may `act` (the delegation has not expired and the service is
 * a member of the tenant), that the user is still a member
 * (`delegator_active`) and that the delegation names the receiver
 * (`reach`). The delegation is looked up by user and service; a revoked one
 * is gone with its row, so the grant refuses it at once.
 *
 * @param context - The request.
 * @param input - The tenant, the user, the service and the receiver.
 * @returns Nothing, `invalid_grant`, or `internal` when SpiceDB fails.
 */
export async function assertDelegated(
  context: IRequestContext,
  input: IAssertDelegatedArgs,
): Promise<IResult<void, IRequestError>> {
  const delegation = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findDelegation(transaction, input),
  });
  if (delegation === undefined) return err(refused());
  const resource = { type: "delegation", id: delegation.id };
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: [
      { resource, permission: "act", subject: { type: "service_account", id: input.service } },
      { resource, permission: "delegator_active", subject: { type: "user", id: input.userId } },
      { resource, permission: "reach", subject: { type: "service_account", id: input.receiver } },
    ],
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  return result.value.allowed.every((isAllowed) => isAllowed) ? ok(undefined) : err(refused());
}

/** The one answer to every call that no delegation allows. */
function refused(): IRequestError {
  return oauthError("invalid_grant", "The user does not delegate this to the service.");
}
