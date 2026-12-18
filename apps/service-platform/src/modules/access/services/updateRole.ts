import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { RoleUpdate } from "../interfaces/RoleUpdate.ts";
import type { UpdateRoleInput } from "../interfaces/UpdateRoleInput.ts";
import { toRole } from "../../../services/toRole.ts";
import { toRolePermissionUpdates } from "./toRolePermissionUpdates.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { deleteRolePermissions } from "../repositories/deleteRolePermissions.ts";
import { findRoleIdByName } from "../repositories/findRoleIdByName.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { updateRoleRow } from "../repositories/updateRoleRow.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { assertRoleChangeAllowed } from "./assertRoleChangeAllowed.ts";
import { lockManageableRole } from "./lockManageableRole.ts";
import { roleChangesOf } from "./roleChangesOf.ts";
import { roleNameTakenError } from "./roleNameTakenError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes a role's name, description or whole set of permissions, which
 * applies to every assignee at once (`platform.role.updated`; nothing when nothing
 * changes). Needs `platform.manage_access` (`403`), the current
 * `ETag` (`412`) and every permission added or removed (`403`
 * `permission_not_held`). Built-in roles are `409` `built_in_role` as
 * {@link assertRoleChangeAllowed} says.
 */
export async function updateRole(context: RequestContext, input: UpdateRoleInput): Promise<Role> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.roleId });
  const updated = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<RoleUpdate> => {
      const role = await lockManageableRole(context, { transaction, roleId: input.roleId });
      if (role === undefined) throw toHttpError(notFoundError("The role"));
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toRoleResource(context, role)) });
      const changes = await roleChangesOf(context, { transaction, role, document: input.document });
      assertRoleChangeAllowed(role, input.document, changes);
      await assertConferredHeld(context, {
        permissionIds: [...changes.added, ...changes.removed],
        owner: false,
      });
      const changed = [
        ...(changes.name === undefined ? [] : ["name"]),
        ...(changes.description === undefined ? [] : ["description"]),
        ...(changes.added.length + changes.removed.length === 0 ? [] : ["permissions"]),
      ];
      if (changed.length === 0) return { role, changed: false };
      if (changes.name !== undefined && (await findRoleIdByName(transaction, { name: changes.name }))) {
        throw roleNameTakenError();
      }
      const row = await updateRoleRow(transaction, { roleId: role.id, ...changes });
      if (row === undefined) throw toHttpError(notFoundError("The role"));
      await insertRolePermissions(transaction, { roleId: role.id, permissionIds: changes.added });
      await deleteRolePermissions(transaction, { roleId: role.id, permissionIds: changes.removed });
      const peopleOnlyIds = peopleOnlyPermissionIds(context);
      await enqueueRelationshipWrite(transaction, {
        updates: [
          ...toRolePermissionUpdates({
            tenantId,
            roleId: role.id,
            permissionIds: changes.added,
            peopleOnlyIds,
            operation: "touch",
          }),
          ...toRolePermissionUpdates({
            tenantId,
            roleId: role.id,
            permissionIds: changes.removed,
            peopleOnlyIds,
            operation: "delete",
          }),
        ],
      });
      await emitEvent(transaction, {
        type: "platform.role.updated",
        actor: principalActorOf(context),
        data: { roleId: role.id, changed },
      });
      await reserveQueuedRelationships(transaction);
      const permissionIds = [
        ...role.permissionIds.filter((id) => !changes.removed.includes(id)),
        ...changes.added,
      ].toSorted();
      return { role: toRole(context, { row, permissionIds }), changed: true };
    },
  });
  if (updated.changed) await applyQueuedRelationships(context, { tenantId });
  return updated.role;
}
