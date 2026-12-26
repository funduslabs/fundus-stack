import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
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
import type { IDeleteUserArgs } from "../interfaces/IDeleteUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { lockUser } from "../repositories/lockUser.ts";
import { pseudonymiseInvitationRows } from "../repositories/pseudonymiseInvitationRows.ts";
import { pseudonymiseUserRow } from "../repositories/pseudonymiseUserRow.ts";
import { assertBreakGlassRemains } from "./assertBreakGlassRemains.ts";
import { isLastActiveOwner } from "./isLastActiveOwner.ts";
import { lastOwnerError } from "./lastOwnerError.ts";
import { removeMemberships } from "./removeMemberships.ts";
import { deleteMailsOfTopic } from "../../../repositories/deleteMailsOfTopic.ts";
import { deleteMailsOfUser } from "../../../repositories/deleteMailsOfUser.ts";

/**
 * Deletes a user (GDPR erasure): pseudonymises its row and
 * its invitations, deletes its waiting mails, erases its sign-in data (authenticator apps, sign-ins,
 * the personal data of sessions and tokens), removes its roles and permissions (`*.unassigned`), team memberships
 * (`platform.team.member_removed`) and SpiceDB relationships, and emits
 * `platform.user.deleted`; the identity module revokes its sessions and tokens and
 * its service accounts pass to the longest-standing active owner of the
 * tenant on that event (`transferServiceAccountsOfDeletedOwner`). Needs `platform.manage_users` (`403`) and the current
 * `ETag` in `If-Match` (`412`). A user its connector maintains, the last
 * active owner, and the last active break-glass user while single sign-on is
 * enforced, are `409`.
 *
 * @param context - The context of the request.
 * @param input - The user, `If-Match`, the eraser of sign-in data and the writes of access.
 * @returns Nothing, or why the user was not deleted.
 */
export async function deleteUser(
  context: IRequestContext,
  input: IDeleteUserArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  const tenantId = tenant.value.id;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const user = await lockUser(transaction, input);
      if (user === undefined || user.deletedAt !== null) return err(notFoundError("The user"));
      const fresh = checkIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toUserResource(context, user)),
      });
      if (!fresh.isOk) return fresh;
      if (user.managedBy !== null) {
        return err({ code: "managed_externally", detail: "The user is deleted by its connector only." });
      }
      const last = await isLastActiveOwner({ transaction, user });
      if (!last.isOk) return last;
      if (last.value) return err(lastOwnerError());
      const breakGlass = await assertBreakGlassRemains(transaction, user);
      if (!breakGlass.isOk) return breakGlass;
      return eraseUser(context, transaction, { user, input });
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}

/** Removes the user's access and memberships, pseudonymises it and emits `platform.user.deleted`. */
async function eraseUser(
  context: IRequestContext,
  transaction: ITenantTransaction,
  erasure: { readonly user: IUser; readonly input: IDeleteUserArgs },
): Promise<IResult<void, IRequestError>> {
  const { user, input } = erasure;
  const subject = { type: "user" as const, id: user.id };
  const removed = await input.access.removeSubjectAssignments(context, { transaction, subject });
  if (!removed.isOk) return removed;
  await removeMemberships(context, { transaction, memberType: "user", memberId: user.id });
  await pseudonymiseUserRow(transaction, { userId: user.id });
  const formerUser = { userId: user.id, email: user.email };
  const invitationIds = await pseudonymiseInvitationRows(transaction, formerUser);
  await deleteMailsOfTopic(transaction, { kind: "invitation", topics: invitationIds });
  await deleteMailsOfUser(transaction, user.id);
  await input.eraseSignInData(transaction, formerUser);
  await enqueueRelationshipWrite(transaction, {
    updates: [
      {
        operation: "delete",
        relationship: { resource: { type: "tenant", id: transaction.tenantId }, relation: "member", subject },
      },
    ],
  });
  await enqueueRelationshipDelete(transaction, { filter: { resourceType: "user", resourceId: user.id } });
  await emitEvent(transaction, {
    type: "platform.user.deleted",
    actor: principalActorOf(context),
    data: { userId: user.id },
  });
  await reserveQueuedRelationships(transaction);
  return ok(undefined);
}
