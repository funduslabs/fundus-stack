import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateRoleInput } from "../interfaces/CreateRoleInput.ts";
import type { Role } from "../../../interfaces/Role.ts";
import { toNewRoleUpdates } from "./toNewRoleUpdates.ts";
import { toRole } from "../../../services/toRole.ts";
import { insertRole } from "../repositories/insertRole.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";
import { roleNameTakenError } from "./roleNameTakenError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Creates a custom role with its permissions, writes its SpiceDB
 * relationships and emits `platform.role.created`. Needs `platform.manage_access` (`403`) and every permission the role contains (`403`
 * `permission_not_held`); an unknown permission is `422`, a taken name
 * `409` `role_name_taken`.
 */
export async function createRole(context: RequestContext, input: CreateRoleInput): Promise<Role> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_access" }));
  const { attributes, relationships } = input.document.data;
  const permissionIds = await catalogPermissionIdsOf(context, {
    entries: relationships?.permissions?.data ?? [],
  });
  await assertConferredHeld(context, { permissionIds, owner: false });
  const role = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<Role> => {
      const row = await insertRole(transaction, {
        id: createUuidV7(),
        name: attributes.name,
        description: attributes.description ?? "",
        builtIn: null,
      });
      if (row === undefined) throw roleNameTakenError();
      await insertRolePermissions(transaction, { roleId: row.id, permissionIds });
      const created = toRole(context, { row, permissionIds });
      await enqueueRelationshipWrite(transaction, {
        updates: toNewRoleUpdates(created, peopleOnlyPermissionIds(context)),
      });
      await emitEvent(transaction, {
        type: "platform.role.created",
        actor: principalActorOf(context),
        data: { roleId: created.id },
      });
      await reserveQueuedRelationships(transaction);
      return created;
    },
  });
  await applyQueuedRelationships(context, { tenantId });
  return role;
}
