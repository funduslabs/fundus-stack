import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IListPrincipalAccessArgs } from "../../../interfaces/IListPrincipalAccessArgs.ts";
import type { IPrincipalAccess } from "../../../interfaces/IPrincipalAccess.ts";
import type { IPrincipalTeams } from "../../../interfaces/IPrincipalTeams.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { listTeamAssignmentRows } from "../../../repositories/listTeamAssignmentRows.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { listPrincipalAssignmentRows } from "../repositories/listPrincipalAssignmentRows.ts";

/**
 * Lists what each of some users and service accounts is given: directly, by
 * its teams, and by the teams above them where the assignment includes subteams.
 *
 * @param context - The request.
 * @param input - The users and service accounts with their teams, and the transaction.
 * @returns The access by id, empty for a caller without `platform.view_access`; or the error of the check.
 */
export async function listPrincipalAccess(
  context: IRequestContext,
  input: IListPrincipalAccessArgs,
): Promise<IResult<ReadonlyMap<string, IPrincipalAccess>, IRequestError>> {
  const { transaction, principals } = input;
  if (principals.length === 0) return ok(new Map());
  const canView = await hasTenantPermission(context, { permission: "platform.view_access" });
  if (!canView.isOk) return canView;
  if (!canView.value) return ok(new Map());
  const direct = await listPrincipalAssignmentRows(transaction, {
    principalIds: principals.map((principal) => principal.id),
  });
  const byTeams = await listTeamAssignmentRows(transaction, {
    teamIds: [...new Set(principals.flatMap(({ teamIds, ancestorIds }) => [...teamIds, ...ancestorIds]))],
  });
  return ok(
    new Map(
      principals.map((principal) => [
        principal.id,
        accessOf([
          ...direct.filter((row) => row.subjectId === principal.id),
          ...byTeams.filter((row) => isReaching(row, principal)),
        ]),
      ]),
    ),
  );
}

/** Whether the assignment of a team reaches a member. */
function isReaching(row: IAssignment, { teamIds, ancestorIds }: IPrincipalTeams): boolean {
  return (
    teamIds.includes(row.subjectId) || (row.shouldIncludeSubteams && ancestorIds.includes(row.subjectId))
  );
}

/** The different roles, with where they come from, and permissions of the assignments. */
function accessOf(assignments: readonly IAssignment[]): IPrincipalAccess {
  const idsOf = (kind: IAssignment["kind"]): string[] => [
    ...new Set(assignments.filter((row) => row.kind === kind).map((row) => row.targetId)),
  ];
  return {
    roles: idsOf("role").map((id) => {
      const given = assignments.filter((row) => row.kind === "role" && row.targetId === id);
      const byTeams = given.filter((row) => row.subjectType === "team");
      return { id, isDirect: byTeams.length < given.length, teamIds: byTeams.map((row) => row.subjectId) };
    }),
    permissionIds: idsOf("permission"),
  };
}
