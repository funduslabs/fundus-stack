import type { JsonApiResource } from "@fundusstack/server";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import type { ServiceAccountIncludes } from "../interfaces/ServiceAccountIncludes.ts";
import type { ServiceAccountIncludesInput } from "../interfaces/ServiceAccountIncludesInput.ts";
import { toTeamResource } from "./toTeamResource.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { findTeamIdsOfMembers } from "../repositories/findTeamIdsOfMembers.ts";
import { findTeamsByIds } from "../repositories/findTeamsByIds.ts";
import { findUsersByIds } from "../repositories/findUsersByIds.ts";
import { accessLinkageOf } from "./accessLinkageOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The relationships and included resources `include` asks for on service
 * accounts: their owners and teams (seen with `platform.view_directory` or
 * by the account itself), the roles and permissions given to them directly
 * and their effective permissions (seen by the account itself and with
 * `platform.view_access`). What the caller may not see is left out.
 */
export async function serviceAccountIncludesOf(
  context: RequestContext,
  input: ServiceAccountIncludesInput,
): Promise<ServiceAccountIncludes> {
  const wanted = new Set(input.include);
  if (wanted.size === 0 || input.serviceAccounts.length === 0)
    return { relationships: new Map(), included: [] };
  const caller = subjectOf(context);
  const viewsAccess = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.view_access" }),
  );
  const viewsDirectory = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.view_directory" }),
  );
  const relationships = new Map<string, Record<string, unknown>>();
  const included: JsonApiResource[] = [];
  const roleIds: string[] = [];
  const permissionIds: string[] = [];
  const ownerIds = new Set<string>();
  await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction) => {
      const memberIds = input.serviceAccounts.map((serviceAccount) => serviceAccount.id);
      const teamsOf = wanted.has("teams")
        ? await findTeamIdsOfMembers(transaction, { memberType: "service_account", memberIds })
        : new Map<string, string[]>();
      const teamIds = new Set<string>();
      for (const serviceAccount of input.serviceAccounts) {
        const itself = caller?.type === "service_account" && caller.id === serviceAccount.id;
        const linkage: Record<string, unknown> = {};
        if (viewsDirectory || itself) {
          if (wanted.has("owner")) ownerIds.add(serviceAccount.ownerId);
          if (wanted.has("teams")) {
            const ids = teamsOf.get(serviceAccount.id) ?? [];
            for (const id of ids) teamIds.add(id);
            linkage["teams"] = { data: ids.map((id) => ({ type: "teams", id })) };
          }
        }
        if (viewsAccess || itself) {
          const subject = { type: "service_account" as const, id: serviceAccount.id };
          const access = await accessLinkageOf(context, { transaction, subject, wanted });
          Object.assign(linkage, access.linkage);
          roleIds.push(...access.roleIds);
          permissionIds.push(...access.permissionIds);
        }
        relationships.set(serviceAccount.id, linkage);
      }
      for (const user of await findUsersByIds(transaction, { userIds: [...ownerIds] }))
        included.push(toUserResource(context, user));
      for (const team of await findTeamsByIds(transaction, { teamIds: [...teamIds] }))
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
