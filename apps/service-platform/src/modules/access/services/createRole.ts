import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateRoleArgs } from "../interfaces/ICreateRoleArgs.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import { toNewRoleUpdates } from "./toNewRoleUpdates.ts";
import { toRole } from "../../../services/toRole.ts";
import { insertRole } from "../repositories/insertRole.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";
import { roleNameTakenError } from "./roleNameTakenError.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Creates a custom role with its permissions, writes its SpiceDB
 * relationships and emits `platform.role.created`. Needs `platform.manage_access` (`403`) and every permission the role contains (`403`
 * `permission_not_held`); an unknown permission is `422`, a taken name
 * `409` `role_name_taken`.
 *
 * @param context - The request.
 * @param input - The request document.
 * @returns The new role, or why it was not created.
 */
export async function createRole(
  context: IRequestContext,
  input: ICreateRoleArgs,
): Promise<IResult<IRole, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const permissionIds = await heldPermissionIdsOf(context, input);
  if (!permissionIds.isOk) return permissionIds;
  const { attributes } = input.document.data;
  const role = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<IRole, IRequestError>> => {
      const row = await insertRole(transaction, {
        id: createUuidV7(),
        name: attributes.name,
        description: attributes.description ?? "",
        builtIn: null,
      });
      if (row === undefined) return err(roleNameTakenError());
      await insertRolePermissions(transaction, { roleId: row.id, permissionIds: permissionIds.value });
      const created = toRole({ row, permissionIds: permissionIds.value });
      await enqueueRelationshipWrite(transaction, {
        resource: { type: "role", id: created.id },
        updates: toNewRoleUpdates(created, peopleOnlyPermissionIds(useProductRegistry())),
      });
      await emitEvent(transaction, {
        type: "platform.role.created",
        actor: principalActorOf(context),
        data: { roleId: created.id },
      });
      await reserveQueuedRelationships(transaction);
      return ok(created);
    },
  });
  if (!role.isOk) return role;
  await applyQueuedRelationships(context, { tenantId });
  return role;
}

/**
 * Checks `platform.manage_access`, and that the permissions of the new
 * role exist and the caller holds them.
 *
 * @param context - The request.
 * @param input - The request document.
 * @returns The ids of the role's permissions, or the refusal.
 */
async function heldPermissionIdsOf(
  context: IRequestContext,
  input: ICreateRoleArgs,
): Promise<IResult<readonly string[], IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_access" });
  if (!permitted.isOk) return permitted;
  const permissionIds = await catalogPermissionIdsOf(context, {
    entries: input.document.data.relationships?.permissions?.data ?? [],
  });
  if (!permissionIds.isOk) return permissionIds;
  const held = await assertConferredHeld(context, { permissionIds: permissionIds.value, isOwner: false });
  return held.isOk ? permissionIds : held;
}
