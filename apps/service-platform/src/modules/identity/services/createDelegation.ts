import { createUuidV7, FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateDelegationInput } from "../interfaces/CreateDelegationInput.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import { toDelegationRelationships } from "./toDelegationRelationships.ts";
import { deleteDelegationRow } from "../repositories/deleteDelegationRow.ts";
import { findDelegation } from "../repositories/findDelegation.ts";
import { insertDelegation } from "../repositories/insertDelegation.ts";
import { assertDelegable } from "./assertDelegable.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lets a service act for the caller outside a request (policy § 9.7 (2)):
 * stores the delegation, writes its relationships to SpiceDB before it
 * answers, and emits `platform.delegation.created`. The session must be
 * recent (`403` `reauthentication_required`), the delegation bounded
 * (`422`, `assertDelegable`), and one to the same service that has not
 * expired is `409`; an expired one is replaced.
 */
export async function createDelegation(
  context: RequestContext,
  input: CreateDelegationInput,
): Promise<Delegation> {
  assertRecentAuthentication(context);
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  await assertDelegable(context, { ...input, tenantId });
  const delegation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const existing = await findDelegation(transaction, input);
      if (existing !== undefined && existing.expiresAt.getTime() <= Date.now()) {
        await deleteDelegationRow(transaction, { userId: input.userId, delegationId: existing.id });
        await enqueueRelationshipDelete(transaction, {
          filter: { resourceType: "delegation", resourceId: existing.id },
        });
      }
      const created = await insertDelegation(transaction, {
        id: createUuidV7(),
        userId: input.userId,
        service: input.service,
        receivers: [...new Set(input.receivers)].toSorted(),
        expiresAt: input.expiresAt,
      });
      if (created === undefined) {
        throw new FundusError("conflict", `You delegate to ${input.service} already: revoke that first.`, {
          status: 409,
        });
      }
      await enqueueRelationshipWrite(transaction, { updates: toDelegationRelationships(created) });
      await reserveQueuedRelationships(transaction);
      await emitEvent(transaction, {
        type: "platform.delegation.created",
        actor: { type: "user", id: input.userId },
        data: { delegationId: created.id, service: created.service },
      });
      return created;
    },
  });
  await applyQueuedRelationships(context, { tenantId });
  return delegation;
}
