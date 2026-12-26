import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IEndAdministrationArgs } from "../../../interfaces/IEndAdministrationArgs.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findBuiltInRole } from "../../../repositories/findBuiltInRole.ts";
import { findRolePermissionIds } from "../../../repositories/findRolePermissionIds.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { toRole } from "../../../services/toRole.ts";
import { deleteAssignment } from "../repositories/deleteAssignment.ts";
import { listAssignmentRows } from "../repositories/listAssignmentRows.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { isAdministrative } from "./isAdministrative.ts";
import { writeRoleChanges } from "./writeRoleChanges.ts";

/**
 * Takes the administration of a demo from everybody who has it, in the
 * caller's transaction: the role `owner`, every role that contains an
 * administrative permission (`isAdministrative`), `admin` among them, and
 * every such permission given directly, from users, teams and service
 * accounts, and out of the role `member`, which everyone holds. The roles
 * themselves stay, and so does everything of the products.
 *
 * @param context - The request.
 * @param input - The transaction and the actor of the events.
 * @returns Nothing, or why it could not be taken.
 */
export async function endAdministration(
  context: IRequestContext,
  input: IEndAdministrationArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, actor } = input;
  const ownerRole = await ownerRoleIdOf(context, { transaction });
  if (!ownerRole.isOk) return ownerRole;
  const ownerRoleId = ownerRole.value;
  const assignments = await listAssignmentRows(transaction);
  const administrative = await administrativeRolesOf(transaction, assignments);
  for (const { kind, targetId, subjectType, subjectId } of assignments) {
    const isDoomed =
      kind === "permission"
        ? isAdministrative(targetId)
        : targetId === ownerRoleId || administrative.has(targetId);
    if (!isDoomed) continue;
    const subject = { type: subjectType, id: subjectId };
    const assignment = await deleteAssignment(transaction, { kind, targetId, subject });
    if (assignment !== undefined)
      await dropAssignment(context, { transaction, assignment, ownerRoleId, actor });
  }
  return narrowMemberRole(context, transaction);
}

/** The ids of the assigned roles that contain an administrative permission. */
async function administrativeRolesOf(
  transaction: ITenantTransaction,
  assignments: readonly IAssignment[],
): Promise<ReadonlySet<string>> {
  const roleIds = new Set(assignments.filter(({ kind }) => kind === "role").map(({ targetId }) => targetId));
  const permissionIds = await findRolePermissionIds(transaction, { roleIds: [...roleIds] });
  return new Set(
    [...permissionIds].filter(([, ids]) => ids.some(isAdministrative)).map(([roleId]) => roleId),
  );
}

/** Takes administrative permissions out of the role `member`, if the filling put any there. */
async function narrowMemberRole(
  context: IRequestContext,
  transaction: ITenantTransaction,
): Promise<IResult<void, IRequestError>> {
  const row = await findBuiltInRole(transaction, { builtIn: "member" });
  if (row === undefined) return ok(undefined);
  const permissionIds = (await findRolePermissionIds(transaction, { roleIds: [row.id] })).get(row.id) ?? [];
  const removed = permissionIds.filter((id) => isAdministrative(id));
  if (removed.length === 0) return ok(undefined);
  const role = toRole({ row, permissionIds });
  const changes = { added: [], removed };
  const written = await writeRoleChanges(context, { transaction, role, changes, changed: ["permissions"] });
  return written.isOk ? ok(undefined) : written;
}
