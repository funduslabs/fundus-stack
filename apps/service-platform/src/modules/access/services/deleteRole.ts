import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../shared/outbox/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteRoleInput } from "../interfaces/DeleteRoleInput.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { deleteRoleRow } from "../repositories/deleteRoleRow.ts";
import { deleteTargetAssignmentRows } from "../repositories/deleteTargetAssignmentRows.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { builtInRoleError } from "./builtInRoleError.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { lockManageableRole } from "./lockManageableRole.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";

/**
 * Deletes a custom role with all its assignments (`platform.role.unassigned` for
 * each) and SpiceDB relationships, and emits `platform.role.deleted`. Needs
 * `platform.manage_access` (`403`), the current `ETag` (`412`) and
 * every permission of the role (`403` `permission_not_held`); built-in
 * roles are `409` `built_in_role`.
 */
export async function deleteRole(context: RequestContext, input: DeleteRoleInput): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const role = await lockManageableRole(context, { transaction, roleId: input.roleId });
      if (role === undefined) throw notFoundError("The role");
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toRoleResource(context, role)) });
      if (role.builtIn !== null) throw builtInRoleError("Built-in roles cannot be deleted.", "/data");
      await assertConferredHeld(context, { permissionIds: role.permissionIds, owner: false });
      const ownerRoleId = await ownerRoleIdOf(context, { transaction });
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
