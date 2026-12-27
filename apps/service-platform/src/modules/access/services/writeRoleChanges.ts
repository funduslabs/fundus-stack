import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import type { IRoleChangesWrite } from "../interfaces/IRoleChangesWrite.ts";
import { toRole } from "../../../services/toRole.ts";
import { toRolePermissionUpdates } from "./toRolePermissionUpdates.ts";
import { deleteRolePermissions } from "../repositories/deleteRolePermissions.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { updateRoleRow } from "../repositories/updateRoleRow.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Stores checked changes of a role (`updateRole`): its row and
 * permissions, its SpiceDB relationships through the outbox, and
 * `platform.role.updated`.
 *
 * @param context - The request.
 * @param input - The role, its changes and the transaction.
 * @returns The changed role, or `404` when it is gone.
 */
export async function writeRoleChanges(
  context: IRequestContext,
  input: IRoleChangesWrite,
): Promise<IResult<IRole, IRequestError>> {
  const { transaction, role, changes } = input;
  const row = await updateRoleRow(transaction, { roleId: role.id, ...changes });
  if (row === undefined) return err(notFoundError("The role"));
  await insertRolePermissions(transaction, { roleId: role.id, permissionIds: changes.added });
  await deleteRolePermissions(transaction, { roleId: role.id, permissionIds: changes.removed });
  const peopleOnlyIds = peopleOnlyPermissionIds(useProductRegistry());
  const of = (permissionIds: readonly string[], operation: "touch" | "delete") =>
    toRolePermissionUpdates({
      tenantId: transaction.tenantId,
      roleId: role.id,
      permissionIds,
      peopleOnlyIds,
      operation,
    });
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "role", id: role.id },
    updates: [...of(changes.added, "touch"), ...of(changes.removed, "delete")],
  });
  await emitEvent(transaction, {
    type: "platform.role.updated",
    actor: principalActorOf(context),
    data: { roleId: role.id, changed: input.changed },
  });
  await reserveQueuedRelationships(transaction);
  const permissionIds = [
    ...role.permissionIds.filter((id) => !changes.removed.includes(id)),
    ...changes.added,
  ].toSorted();
  return ok(toRole({ row, permissionIds }));
}
