import type { JsonApiResource } from "@fundusstack/server";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { effectivePermissionIdsOf } from "../../../services/effectivePermissionIdsOf.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { listSubjectAssignments } from "../../../services/listSubjectAssignments.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import type { UserIncludes } from "../interfaces/UserIncludes.ts";
import type { UserIncludesInput } from "../interfaces/UserIncludesInput.ts";
import { toTeamResource } from "./toTeamResource.ts";
import { findTeamIdsOfMembers } from "../repositories/findTeamIdsOfMembers.ts";
import { findTeamsByIds } from "../repositories/findTeamsByIds.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The relationships and included resources `include` asks for on users:
 * their teams (seen with `platform.view_directory`), the roles and
 * permissions given to them directly and their effective permissions
 * (seen by the user itself and with `platform.view_access`). What the
 * caller may not see is left out.
 */
export async function userIncludesOf(
  context: RequestContext,
  input: UserIncludesInput,
): Promise<UserIncludes> {
  const wanted = new Set(input.include);
  if (wanted.size === 0 || input.users.length === 0) return { relationships: new Map(), included: [] };
  const caller = subjectOf(context);
  const viewsAccess = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.view_access" }),
  );
  const viewsDirectory = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.view_directory" }),
  );
  const relationships = new Map<string, Record<string, unknown>>();
  const included: JsonApiResource[] = [];
  const permissionIds: string[] = [];
  await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction) => {
      const teamsOf = wanted.has("teams")
        ? await findTeamIdsOfMembers(transaction, {
            memberType: "user",
            memberIds: input.users.map((user) => user.id),
          })
        : new Map<string, string[]>();
      const roleIds: string[] = [];
      for (const user of input.users) {
        const subject = { type: "user" as const, id: user.id };
        const mayViewAccess = viewsAccess || caller?.id === user.id;
        const linkage: Record<string, unknown> = {};
        if (wanted.has("teams") && (viewsDirectory || caller?.id === user.id)) {
          linkage["teams"] = { data: (teamsOf.get(user.id) ?? []).map((id) => ({ type: "teams", id })) };
        }
        for (const kind of ["role", "permission"] as const) {
          const name = kind === "role" ? "roles" : "permissions";
          if (!wanted.has(name) || !mayViewAccess) continue;
          const ids = (await listSubjectAssignments(context, { transaction, subject, kind })).map(
            (assignment) => assignment.targetId,
          );
          linkage[name] = { data: ids.map((id) => ({ type: name, id })) };
          (kind === "role" ? roleIds : permissionIds).push(...ids);
        }
        if (wanted.has("effectivePermissions") && mayViewAccess) {
          const ids = orThrowHttpError(await effectivePermissionIdsOf(context, { subject, transaction }));
          linkage["effectivePermissions"] = { data: ids.map((id) => ({ type: "permissions", id })) };
          permissionIds.push(...ids);
        }
        relationships.set(user.id, linkage);
      }
      const teamIds = [...new Set([...teamsOf.values()].flat())];
      for (const team of await findTeamsByIds(transaction, { teamIds }))
        included.push(toTeamResource(context, team));
      const roles = orThrowHttpError(
        await loadRoles(context, {
          transaction,
          rows: await findRoleRows(transaction, { roleIds: [...new Set(roleIds)] }),
        }),
      );
      for (const role of roles) included.push(toRoleResource(context, role));
    },
  });
  included.push(...orThrowHttpError(await toIncludedPermissions(context, { permissionIds })));
  return { relationships, included };
}
