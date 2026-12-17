import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { peopleOnlyPermissionIds } from "../../../shared/authorization/peopleOnlyPermissionIds.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CreateRoleInput } from "../interfaces/CreateRoleInput.ts";
import type { Role } from "../../../interfaces/Role.ts";
import { toNewRoleUpdates } from "../mappers/toNewRoleUpdates.ts";
import { toRole } from "../../../services/toRole.ts";
import { insertRole } from "../repositories/insertRole.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";
import { roleNameTakenError } from "./roleNameTakenError.ts";

/**
 * Creates a custom role with its permissions, writes its SpiceDB
 * relationships and emits `platform.role.created`. Needs `platform.manage_access` (`403`) and every permission the role contains (`403`
 * `permission_not_held`); an unknown permission is `422`, a taken name
 * `409` `role_name_taken`.
 */
export async function createRole(context: RequestContext, input: CreateRoleInput): Promise<Role> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_access" });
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
