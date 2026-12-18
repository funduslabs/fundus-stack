import { toHttpError } from "@fundusstack/server";
import { checkBulkPermissions } from "@fundusstack/authz";
import { authorizationConsistency } from "../../../constants/authorizationConsistency.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DelegatedCallInput } from "../interfaces/DelegatedCallInput.ts";
import { findDelegation } from "../repositories/findDelegation.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * Refuses (`invalid_grant`) a call a service wants to make for a user
 * unless SpiceDB holds a delegation from that user to the service account
 * of the service (policy § 9.7 (2), § 9.8 (4)): one SpiceDB bulk check that
 * the service may `act` (the delegation has not expired and the service is
 * a member of the tenant), that the user is still a member
 * (`delegator_active`) and that the delegation names the receiver
 * (`reach`). The delegation is looked up by user and service; a revoked one
 * is gone with its row, so the grant refuses it at once.
 */
export async function assertDelegated(context: RequestContext, input: DelegatedCallInput): Promise<void> {
  const delegation = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findDelegation(transaction, input),
  });
  if (delegation === undefined) throw refused();
  const resource = { type: "delegation", id: delegation.id };
  const result = unwrapSpiceDb(
    await checkBulkPermissions(context, {
      checks: [
        { resource, permission: "act", subject: { type: "service_account", id: input.service } },
        { resource, permission: "delegator_active", subject: { type: "user", id: input.userId } },
        { resource, permission: "reach", subject: { type: "service_account", id: input.receiver } },
      ],
      consistency: authorizationConsistency,
    }),
  );
  if (!result.allowed.every((allowed) => allowed)) throw refused();
}

/** The one answer to every call that no delegation allows. */
function refused(): Error {
  return toHttpError(oauthError("invalid_grant", "The user does not delegate this to the service."));
}
