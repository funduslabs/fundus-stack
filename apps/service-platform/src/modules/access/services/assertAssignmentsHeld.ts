import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import type { IAssertAssignmentsHeldArgs } from "../interfaces/IAssertAssignmentsHeldArgs.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";

/**
 * Refuses with `403` `permission_not_held` unless the caller holds
 * everything that some assignments confer: the permissions, those of the
 * roles, and the `owner` role itself if it is among them.
 *
 * @param context - The request.
 * @param input - The assignments and the transaction.
 * @returns Nothing, or the refusal.
 */
export async function assertAssignmentsHeld(
  context: IRequestContext,
  input: IAssertAssignmentsHeldArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, assignments } = input;
  const roleIds = assignments.filter((row) => row.kind === "role").map((row) => row.targetId);
  const roles =
    roleIds.length === 0
      ? ok([])
      : await loadRoles(context, { transaction, rows: await findRoleRows(transaction, { roleIds }) });
  if (!roles.isOk) return roles;
  return assertConferredHeld(context, {
    permissionIds: [
      ...assignments.filter((row) => row.kind === "permission").map((row) => row.targetId),
      ...roles.value.flatMap((role) => role.permissionIds),
    ],
    isOwner: roles.value.some((role) => role.builtIn === "owner"),
  });
}
