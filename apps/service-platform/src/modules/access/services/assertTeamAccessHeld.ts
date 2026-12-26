import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IAssertTeamAccessHeldArgs } from "../../../interfaces/IAssertTeamAccessHeldArgs.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { listSubjectAssignmentRows } from "../../../repositories/listSubjectAssignmentRows.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { loadRoles } from "../../../services/loadRoles.ts";

/**
 * Refuses with `403` `permission_not_held` unless the caller holds
 * everything a new member of the team gets, so that adding a member
 * escalates nothing: the roles and permissions given to the team, and those
 * given to the teams above it with `shouldIncludeSubteams`. Only owners add
 * members to a team that confers the `owner` role.
 *
 * @param context - The request.
 * @param input - The team, the teams above it and the transaction.
 * @returns Nothing, or the refusal.
 */
export async function assertTeamAccessHeld(
  context: IRequestContext,
  input: IAssertTeamAccessHeldArgs,
): Promise<IResult<void, IRequestError>> {
  const reaching = (row: IAssignment) => row.subjectId === input.teamId || row.shouldIncludeSubteams;
  const assignments: IAssignment[] = [];
  for (const teamId of new Set([input.teamId, ...input.ancestorIds])) {
    for (const kind of ["role", "permission"] as const) {
      const rows = await listSubjectAssignmentRows(input.transaction, {
        kind,
        subject: { type: "team", id: teamId },
      });
      assignments.push(...rows.filter(reaching));
    }
  }
  const roleIds = assignments.filter((row) => row.kind === "role").map((row) => row.targetId);
  const roles =
    roleIds.length === 0
      ? ok([])
      : await loadRoles(context, {
          transaction: input.transaction,
          rows: await findRoleRows(input.transaction, { roleIds }),
        });
  if (!roles.isOk) return roles;
  return assertConferredHeld(context, {
    permissionIds: [
      ...assignments.filter((row) => row.kind === "permission").map((row) => row.targetId),
      ...roles.value.flatMap((role) => role.permissionIds),
    ],
    isOwner: roles.value.some((role) => role.builtIn === "owner"),
  });
}
