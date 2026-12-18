import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteRoleInput } from "../interfaces/DeleteRoleInput.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { deleteRoleRow } from "../repositories/deleteRoleRow.ts";
import { deleteTargetAssignmentRows } from "../repositories/deleteTargetAssignmentRows.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { builtInRoleError } from "./builtInRoleError.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { lockManageableRole } from "./lockManageableRole.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Deletes a custom role with all its assignments (`platform.role.unassigned` for
 * each) and SpiceDB relationships, and emits `platform.role.deleted`. Needs
 * `platform.manage_access` (`403`), the current `ETag` (`412`) and
 * every permission of the role (`403` `permission_not_held`); built-in
 * roles are `409` `built_in_role`.
 */
export async function deleteRole(context: RequestContext, input: DeleteRoleInput): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const role = await lockManageableRole(context, { transaction, roleId: input.roleId });
      if (role === undefined) throw toHttpError(notFoundError("The role"));
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toRoleResource(context, role)) });
      if (role.builtIn !== null) throw builtInRoleError("Built-in roles cannot be deleted.", "/data");
      await assertConferredHeld(context, { permissionIds: role.permissionIds, owner: false });
      const ownerRoleId = orThrowHttpError(await ownerRoleIdOf(context, { transaction }));
      const actor = principalActorOf(context);
      for (const assignment of await deleteTargetAssignmentRows(transaction, {
        kind: "role",
        targetId: role.id,
      })) {
        await dropAssignment(context, { transaction, assignment, ownerRoleId, actor });
      }
      await deleteRoleRow(transaction, { roleId: role.id });
      const resource = { type: "role", id: role.id };
      await enqueueRelationshipWrite(transaction, {
        updates: [
          {
            operation: "delete",
            relationship: { resource: { type: "tenant", id: tenantId }, relation: "role", subject: resource },
          },
        ],
      });
      await enqueueRelationshipDelete(transaction, { filter: { resourceType: "role", resourceId: role.id } });
      await enqueueRelationshipDelete(transaction, {
        filter: {
          resourceType: "customer_permission",
          relation: "role",
          subject: { type: "role", id: role.id },
        },
      });
      await reserveQueuedRelationships(transaction);
      await emitEvent(transaction, { type: "platform.role.deleted", actor, data: { roleId: role.id } });
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
