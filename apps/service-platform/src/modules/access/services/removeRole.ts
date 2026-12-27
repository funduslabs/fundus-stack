import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import type { IRemoveRoleArgs } from "../interfaces/IRemoveRoleArgs.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { deleteRoleRow } from "../repositories/deleteRoleRow.ts";
import { deleteTargetAssignmentRows } from "../repositories/deleteTargetAssignmentRows.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { builtInRoleError } from "./builtInRoleError.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { lockManageableRole } from "./lockManageableRole.ts";

/**
 * The work of `deleteRole` in the transaction of the tenant: checks the
 * role, drops its assignments, deletes its row and queues the deletion of
 * its relationships.
 *
 * @param context - The request.
 * @param input - The role, `If-Match` and the transaction.
 * @returns Nothing, or the refusal.
 */
export async function removeRole(
  context: IRequestContext,
  input: IRemoveRoleArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, deletion } = input;
  const locked = await lockManageableRole(context, { transaction, roleId: deletion.roleId });
  if (!locked.isOk) return locked;
  const role = locked.value;
  if (role === undefined) return err(notFoundError("The role"));
  const fresh = checkIfMatch({
    ifMatch: deletion.ifMatch,
    currentEtag: computeEtag(toRoleResource(context, role)),
  });
  if (!fresh.isOk) return fresh;
  if (role.builtIn !== null) return err(builtInRoleError("Built-in roles cannot be deleted.", "/data"));
  const held = await assertConferredHeld(context, { permissionIds: role.permissionIds, isOwner: false });
  if (!held.isOk) return held;
  const ownerRoleId = await ownerRoleIdOf(context, { transaction });
  if (!ownerRoleId.isOk) return ownerRoleId;
  const actor = principalActorOf(context);
  for (const assignment of await deleteTargetAssignmentRows(transaction, {
    kind: "role",
    targetId: role.id,
  })) {
    await dropAssignment(context, { transaction, assignment, ownerRoleId: ownerRoleId.value, actor });
  }
  await deleteRoleRow(transaction, { roleId: role.id });
  await enqueueRoleRelationshipDeletes(transaction, role.id);
  await reserveQueuedRelationships(transaction);
  await emitEvent(transaction, { type: "platform.role.deleted", actor, data: { roleId: role.id } });
  return ok(undefined);
}

/**
 * Queues the deletion of a role's relationships: its link to the tenant,
 * its own relationships and those of the customer permissions it holds.
 *
 * @param transaction - The open transaction of the tenant.
 * @param roleId - The role.
 */
async function enqueueRoleRelationshipDeletes(
  transaction: ITenantTransaction,
  roleId: string,
): Promise<void> {
  const resource = { type: "role", id: roleId };
  await enqueueRelationshipWrite(transaction, {
    updates: [
      {
        operation: "delete",
        relationship: {
          resource: { type: "tenant", id: transaction.tenantId },
          relation: "role",
          subject: resource,
        },
      },
    ],
  });
  await enqueueRelationshipDelete(transaction, { filter: { resourceType: "role", resourceId: roleId } });
  await enqueueRelationshipDelete(transaction, {
    filter: { resourceType: "customer_permission", relation: "role", subject: resource },
  });
}
