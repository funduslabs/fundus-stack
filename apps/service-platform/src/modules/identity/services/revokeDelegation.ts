import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { deleteDelegationRow } from "../repositories/deleteDelegationRow.ts";
import { endDelegation } from "./endDelegation.ts";

import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import type { IfMatchCondition } from "../../../interfaces/IfMatchCondition.ts";
import { toDelegationResource } from "./toDelegationResource.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";
/**
 * Revokes one of the caller's delegations: deletes it and its SpiceDB
 * relationships before it answers, so the jwt-bearer grant refuses the
 * service at once, and emits `platform.delegation.revoked` (reason
 * `revoked`). Another user's delegation is `404`. JWTs issued before stay
 * valid until their `exp`, at most 60 seconds. `If-Match` is not required;
 * when sent, a mismatch is `412` (policy 08 § 8.10 (4)).
 */
export async function revokeDelegation(
  context: RequestContext,
  input: DelegationIdInput & IfMatchCondition,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const delegation = await deleteDelegationRow(transaction, input);
      if (delegation === undefined) throw toHttpError(notFoundError("The delegation"));
      // A mismatch throws and rolls the deletion back.
      if (input.ifMatch !== undefined) {
        assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toDelegationResource(delegation)) });
      }
      await endDelegation(transaction, {
        delegation,
        reason: "revoked",
        actor: { type: "user", id: input.userId },
      });
      await reserveQueuedRelationships(transaction);
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
