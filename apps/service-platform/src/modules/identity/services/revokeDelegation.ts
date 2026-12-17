import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { deleteDelegationRow } from "../repositories/deleteDelegationRow.ts";
import { endDelegation } from "./endDelegation.ts";

import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import type { IfMatchCondition } from "../../../shared/interfaces/IfMatchCondition.ts";
import { toDelegationResource } from "../mappers/toDelegationResource.ts";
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
  const tenantId = requestTenantOf(context).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const delegation = await deleteDelegationRow(transaction, input);
      if (delegation === undefined) throw notFoundError("The delegation");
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
