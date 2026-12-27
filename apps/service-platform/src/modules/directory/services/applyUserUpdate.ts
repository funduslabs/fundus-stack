import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { IApplyUserUpdateArgs } from "../interfaces/IApplyUserUpdateArgs.ts";
import type { IUserUpdate } from "../interfaces/IUserUpdate.ts";
import { toMembershipUpdate } from "./toMembershipUpdate.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { lockUser } from "../repositories/lockUser.ts";
import { updateUserRow } from "../repositories/updateUserRow.ts";
import { checkUserChanges } from "./checkUserChanges.ts";
import { emitUserChangeEvents } from "./emitUserChangeEvents.ts";
import { userChangesOf } from "./userChangesOf.ts";

/**
 * The steps of a user change inside its transaction: check
 * `platform.manage_users` (`403`), load and lock the user (`404`), check
 * `If-Match` (`412`), refuse what the rules forbid (`checkUserChanges`),
 * store the change, emit its events and queue the membership change of a
 * new status, reserved for the caller (`reserveQueuedRelationships`).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the user, the document and `If-Match`.
 * @returns The user as stored and whether its status changed, or why the change is refused.
 */
export async function applyUserUpdate(
  context: IRequestContext,
  input: IApplyUserUpdateArgs,
): Promise<IResult<IUserUpdate, IRequestError>> {
  const { transaction } = input;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  const user = await lockUser(transaction, { userId: input.userId });
  if (user === undefined || user.deletedAt !== null) return err(notFoundError("The user"));
  const fresh = checkIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toUserResource(context, user)),
  });
  if (!fresh.isOk) return fresh;
  const changes = userChangesOf(user, input.document.data.attributes);
  const checked = await checkUserChanges({ transaction, user, changes });
  if (!checked.isOk) return checked;
  if (Object.keys(changes).length === 0) return ok({ user, hasStatusChanged: false });
  const updated = await updateUserRow(transaction, { userId: user.id, changes });
  if (!updated.isOk) return updated;
  await emitUserChangeEvents(context, { transaction, user: updated.value, changes });
  const hasStatusChanged = changes.status !== undefined;
  if (hasStatusChanged) {
    await enqueueRelationshipWrite(transaction, {
      resource: { type: "user", id: updated.value.id },
      updates: [toMembershipUpdate(updated.value)],
    });
    await reserveQueuedRelationships(transaction);
  }
  return ok({ user: updated.value, hasStatusChanged });
}
