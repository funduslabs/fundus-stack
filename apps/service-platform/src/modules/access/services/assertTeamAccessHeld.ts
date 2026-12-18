import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { TeamAccessInput } from "../../../interfaces/TeamAccessInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { listSubjectAssignmentRows } from "../../../repositories/listSubjectAssignmentRows.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { loadRoles } from "../../../services/loadRoles.ts";

/**
 * Refuses with `403` `permission_not_held` unless the caller holds
 * everything a new member of the team gets (ADR G-0012 §6.6, no
 * escalation): the roles and permissions given to the team, and those
 * given to the teams above it with `includeSubteams`. Only owners add
 * members to a team that confers the `owner` role.
 *
 * @param context - The request.
 * @param input - The team, the teams above it and the transaction.
 * @returns Nothing, or the refusal.
 */
export async function assertTeamAccessHeld(
  context: RequestContext,
  input: TeamAccessInput,
): Promise<IResult<void, IRequestError>> {
  const reaching = (row: Assignment) => row.subjectId === input.teamId || row.includeSubteams;
  const assignments: Assignment[] = [];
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
    owner: roles.value.some((role) => role.builtIn === "owner"),
  });
}
