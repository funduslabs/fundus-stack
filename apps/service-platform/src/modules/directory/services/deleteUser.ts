import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../shared/outbox/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteUserInput } from "../interfaces/DeleteUserInput.ts";
import type { UserDeletion } from "../interfaces/UserDeletion.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { lockUser } from "../repositories/lockUser.ts";
import { pseudonymiseInvitationRows } from "../repositories/pseudonymiseInvitationRows.ts";
import { pseudonymiseUserRow } from "../repositories/pseudonymiseUserRow.ts";
import { isLastActiveOwner } from "./isLastActiveOwner.ts";
import { removeMemberships } from "./removeMemberships.ts";
import { userDeletionError } from "./userDeletionError.ts";

/**
 * Deletes a user (GDPR erasure, ADR G-0012 §8): pseudonymises its row and
 * its invitations, erases its sign-in data (authenticator apps, sign-ins,
 * the personal data of sessions and tokens), removes its roles and permissions (`*.unassigned`), team memberships
 * (`platform.team.member_removed`) and SpiceDB relationships, and emits
 * `platform.user.deleted`; the identity module revokes its sessions and tokens and
 * the tenancy module applies `onOwnerDeactivated` to its service accounts
 * on that event. Needs `platform.manage_users` (`403`) and the current
 * `ETag` in `If-Match` (`412`). A user its connector maintains, and the last
 * active owner, are `409`.
 */
export async function deleteUser(context: RequestContext, input: DeleteUserInput): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  const subject = { type: "user" as const, id: input.userId };
  await assertTenantPermission(context, { permission: "platform.manage_users" });
  const deletion = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<UserDeletion> => {
      const user = await lockUser(transaction, input);
      if (user === undefined || user.deletedAt !== null) return { kind: "not_found" };
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toUserResource(context, user)) });
      if (user.managedBy !== null) return { kind: "managed_externally" };
      if (await isLastActiveOwner(context, { transaction, user })) return { kind: "last_owner" };
      await input.access.removeSubjectAssignments(context, { transaction, subject });
      await removeMemberships(context, { transaction, memberType: "user", memberId: user.id });
      await pseudonymiseUserRow(transaction, input);
      const formerUser = { userId: user.id, email: user.email };
      await pseudonymiseInvitationRows(transaction, formerUser);
      await input.eraseSignInData(transaction, formerUser);
      await enqueueRelationshipWrite(transaction, {
        updates: [
          {
            operation: "delete",
            relationship: { resource: { type: "tenant", id: tenantId }, relation: "member", subject },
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
      return { kind: "deleted" };
    },
  });
  if (deletion.kind !== "deleted") throw userDeletionError(deletion);
  await applyQueuedRelationships(context, { tenantId });
}
