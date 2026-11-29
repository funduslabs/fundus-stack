import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import type { ApplyUserUpdateInput } from "../interfaces/ApplyUserUpdateInput.ts";
import type { UserUpdate } from "../interfaces/UserUpdate.ts";
import { toMembershipUpdate } from "../mappers/toMembershipUpdate.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { findUserByExternalId } from "../repositories/findUserByExternalId.ts";
import { lockUser } from "../repositories/lockUser.ts";
import { updateUserRow } from "../repositories/updateUserRow.ts";
import { emitUserChangeEvents } from "./emitUserChangeEvents.ts";
import { isLastActiveOwner } from "./isLastActiveOwner.ts";
import { lockedFieldOf } from "./lockedFieldOf.ts";
import { userChangesOf } from "./userChangesOf.ts";

/**
 * The steps of a user change inside its transaction: load and lock the
 * user, check `user#manage` and `If-Match` (`412`), refuse what the rules
 * forbid, store the change, emit its events and queue the membership change
 * of a new status.
 */
export async function applyUserUpdate(
  context: RequestContext,
  input: ApplyUserUpdateInput,
): Promise<UserUpdate> {
  const { transaction } = input;
  const user = await lockUser(transaction, { userId: input.userId });
  if (user === undefined) return { kind: "not_found" };
  const resource = { type: "user", id: user.id };
  if (!(await hasResourcePermission(context, { resource, permission: "manage" })))
    return { kind: "not_found" };
  assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toUserResource(context, user)) });
  const changes = userChangesOf(user, input.document.data.attributes);
  const locked = lockedFieldOf(user, changes);
  if (locked !== undefined) return { kind: "managed_externally", field: locked };
  if (typeof changes.externalId === "string") {
    const holder = await findUserByExternalId(transaction, { externalId: changes.externalId });
    if (holder !== undefined) return { kind: "external_id_taken" };
  }
  if (changes.status === "deactivated" && (await isLastActiveOwner(context, { transaction, user }))) {
    return { kind: "last_owner" };
  }
  if (Object.keys(changes).length === 0) return { kind: "updated", user, statusChanged: false };
  const updated = await updateUserRow(transaction, { userId: user.id, changes });
  await emitUserChangeEvents(context, { transaction, user: updated, changes });
  const statusChanged = changes.status !== undefined;
  if (statusChanged) await enqueueRelationshipWrite(transaction, { updates: [toMembershipUpdate(updated)] });
  return { kind: "updated", user: updated, statusChanged };
}
