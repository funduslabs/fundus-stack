import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteServiceAccountArgs } from "../interfaces/IDeleteServiceAccountArgs.ts";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { deleteServiceAccountRow } from "../repositories/deleteServiceAccountRow.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import { removeMemberships } from "./removeMemberships.ts";

/**
 * Deletes a service account with its roles and permissions
 * (`*.unassigned`), its team memberships (`platform.team.member_removed`) and its
 * SpiceDB relationships, and emits `platform.service_account.deleted`; the identity
 * module revokes its tokens on that event. Authentication refuses them at
 * once, since the account is gone.
 *
 * @param context - The context of the request.
 * @param input - The service account, `If-Match` and the writes of access.
 * @returns Nothing, or why the service account was not deleted.
 */
export async function deleteServiceAccount(
  context: IRequestContext,
  input: IDeleteServiceAccountArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const loaded = await loadManageableServiceAccount(context, { ...input, transaction });
      if (!loaded.isOk) return loaded;
      if (loaded.value === undefined) return err(notFoundError("The service account"));
      const currentEtag = computeEtag(toServiceAccountResource(context, loaded.value));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      return removeServiceAccount(context, transaction, input);
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}

/** Removes the account's access, memberships, row and relationships and emits its event. */
async function removeServiceAccount(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IDeleteServiceAccountArgs,
): Promise<IResult<void, IRequestError>> {
  const subject = { type: "service_account" as const, id: input.serviceAccountId };
  const removed = await input.access.removeSubjectAssignments(context, { transaction, subject });
  if (!removed.isOk) return removed;
  await removeMemberships(context, { transaction, memberType: subject.type, memberId: subject.id });
  await deleteServiceAccountRow(transaction, input);
  await enqueueRelationshipWrite(transaction, {
    updates: [
      {
        operation: "delete",
        relationship: { resource: { type: "tenant", id: transaction.tenantId }, relation: "member", subject },
      },
    ],
  });
  await enqueueRelationshipDelete(transaction, {
    filter: { resourceType: "service_account", resourceId: subject.id },
  });
  await reserveQueuedRelationships(transaction);
  await emitEvent(transaction, {
    type: "platform.service_account.deleted",
    actor: principalActorOf(context),
    data: { serviceAccountId: subject.id },
  });
  return ok(undefined);
}
