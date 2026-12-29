import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { ICountTeamAccessArgs } from "../../../interfaces/ICountTeamAccessArgs.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITeamAccessCounts } from "../../../interfaces/ITeamAccessCounts.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { listTeamAssignmentRows } from "../../../repositories/listTeamAssignmentRows.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { loadRoles } from "../../../services/loadRoles.ts";

/**
 * Counts the roles and permissions each of some teams confers on its
 * members, those inherited from the teams above it included.
 *
 * @param context - The request.
 * @param input - The teams, each with the teams above it, and the transaction.
 * @returns The counts by team id, empty for a caller without `platform.view_access`; or the error of a check.
 */
export async function countTeamAccess(
  context: IRequestContext,
  input: ICountTeamAccessArgs,
): Promise<IResult<ReadonlyMap<string, ITeamAccessCounts>, IRequestError>> {
  const { transaction, lines } = input;
  if (lines.size === 0) return ok(new Map());
  const canView = await hasTenantPermission(context, { permission: "platform.view_access" });
  if (!canView.isOk) return canView;
  if (!canView.value) return ok(new Map());
  const teamIds = [...new Set([...lines.values()].flat())];
  const given = await listTeamAssignmentRows(transaction, { teamIds });
  const roleIds = [...new Set(given.filter((row) => row.kind === "role").map((row) => row.targetId))];
  const roles = await loadRoles(context, { transaction, rows: await findRoleRows(transaction, { roleIds }) });
  if (!roles.isOk) return roles;
  const permissionsOf = new Map(roles.value.map((role) => [role.id, role.permissionIds]));
  return ok(
    new Map(
      [...lines].map(([teamId, line]) => {
        const above = new Set(line);
        const reaching = given.filter(
          (row) => row.subjectId === teamId || (row.shouldIncludeSubteams && above.has(row.subjectId)),
        );
        return [teamId, countsOf(reaching, permissionsOf)];
      }),
    ),
  );
}

/** Counts the different roles and permissions of the assignments that reach a team. */
function countsOf(
  assignments: readonly IAssignment[],
  permissionsOf: ReadonlyMap<string, readonly string[]>,
): ITeamAccessCounts {
  const idsOf = (kind: IAssignment["kind"]): string[] =>
    assignments.filter((row) => row.kind === kind).map((row) => row.targetId);
  const roles = new Set(idsOf("role"));
  const permissions = new Set([
    ...idsOf("permission"),
    ...[...roles].flatMap((id) => permissionsOf.get(id) ?? []),
  ]);
  return { roles: roles.size, permissions: permissions.size };
}
