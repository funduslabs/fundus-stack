import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateDelegationArgs } from "../interfaces/ICreateDelegationArgs.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import { toDelegationRelationships } from "./toDelegationRelationships.ts";
import { deleteDelegationRow } from "../repositories/deleteDelegationRow.ts";
import { findDelegation } from "../repositories/findDelegation.ts";
import { insertDelegation } from "../repositories/insertDelegation.ts";
import { assertDelegable } from "./assertDelegable.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";

/**
 * Lets a service act for the caller outside a request (policy § 9.7 (2)):
 * stores the delegation, writes its relationships to SpiceDB before it
 * answers, and emits `platform.delegation.created`. The session must be
 * recent (`403` `reauthentication_required`), the delegation bounded
 * (`422`, `assertDelegable`), and one to the same service that has not
 * expired is `409`; an expired one is replaced.
 *
 * @param context - The context of the request.
 * @param input - The user and the delegation.
 * @returns The delegation, or why it was not created.
 */
export async function createDelegation(
  context: IRequestContext,
  input: ICreateDelegationArgs,
): Promise<IResult<IDelegation, IRequestError>> {
  const recent = assertRecentAuthentication(context);
  if (!recent.isOk) return recent;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const delegable = await assertDelegable(context, { ...input, tenantId });
  if (!delegable.isOk) return delegable;
  const delegation = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => storeDelegation(transaction, input),
  });
  if (delegation.isOk) await applyQueuedRelationships(context, { tenantId });
  return delegation;
}

/**
 * Replaces an expired delegation to the same service, stores the new one
 * with its relationships and emits `platform.delegation.created`.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The user and the delegation.
 * @returns The delegation, or `409` when one to the service has not expired.
 */
async function storeDelegation(
  transaction: ITenantTransaction,
  input: ICreateDelegationArgs,
): Promise<IResult<IDelegation, IRequestError>> {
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
    return err({ code: "conflict", detail: `You delegate to ${input.service} already: revoke that first.` });
  }
  await enqueueRelationshipWrite(transaction, { updates: toDelegationRelationships(created) });
  await reserveQueuedRelationships(transaction);
  await emitEvent(transaction, {
    type: "platform.delegation.created",
    actor: { type: "user", id: input.userId },
    data: { delegationId: created.id, service: created.service },
  });
  return ok(created);
}
