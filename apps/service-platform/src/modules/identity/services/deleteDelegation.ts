import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDelegationId } from "../interfaces/IDelegationId.ts";
import { deleteDelegationRow } from "../repositories/deleteDelegationRow.ts";
import { endDelegation } from "./endDelegation.ts";
import { toDelegationResource } from "./toDelegationResource.ts";

/**
 * Revokes one of the caller's delegations: deletes it and its SpiceDB
 * relationships before it answers, so the jwt-bearer grant refuses the
 * service at once, and emits `platform.delegation.revoked` (reason
 * `revoked`). Another user's delegation is `404`. JWTs issued before stay
 * valid until their `exp`, at most 60 seconds. `If-Match` is not required;
 * when sent, a mismatch is `412` (policy 08 § 8.10 (4)).
 *
 * @param context - The context of the request.
 * @param input - The user, the delegation and `If-Match`.
 * @returns Nothing, or why the delegation was not revoked.
 */
export async function deleteDelegation(
  context: IRequestContext,
  input: IDelegationId & IIfMatchCondition,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const revoked = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const delegation = await deleteDelegationRow(transaction, input);
      if (delegation === undefined) return err(notFoundError("The delegation"));
      // A mismatch returns err(…) and rolls the deletion back.
      const currentEtag = computeEtag(toDelegationResource(delegation));
      const ifMatch =
        input.ifMatch === undefined ? undefined : checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (ifMatch?.isOk === false) return ifMatch;
      await endDelegation(transaction, {
        delegation,
        reason: "revoked",
        actor: { type: "user", id: input.userId },
      });
      await reserveQueuedRelationships(transaction);
      return ok(undefined);
    },
  });
  if (revoked.isOk) await applyQueuedRelationships(context, { tenantId });
  return revoked;
}
