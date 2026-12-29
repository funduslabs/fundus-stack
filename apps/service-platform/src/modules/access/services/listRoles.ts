import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListRolesQuery } from "../interfaces/IListRolesQuery.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import { addAssigneeCounts } from "./addAssigneeCounts.ts";
import { roleSortValueOf } from "./roleSortValueOf.ts";
import { listRoleRows } from "../repositories/listRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";

/**
 * Lists the roles of the organization with their permissions and how many
 * hold them directly, filtered, sorted and paged; by default oldest first, so the built-in roles lead.
 * Needs
 * `platform.view_access` (`403`).
 *
 * @param context - The request.
 * @param query - The validated query.
 * @returns The page of roles, or why it cannot be read.
 */
export async function listRoles(
  context: IRequestContext,
  query: IListRolesQuery,
): Promise<IResult<IListPage<IRole>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const filters = parseFilters(query);
  const permitted = await assertTenantPermission(context, { permission: "platform.view_access" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<IListPage<IRole>, IRequestError>> => {
      const catalogue = await tenantCatalogPermissions(context, { transaction });
      if (!catalogue.isOk) return catalogue;
      const known = new Set(catalogue.value.map((permission) => permission.id));
      const permissions = (filters["permission"] ?? []).filter((id) => known.has(id));
      const isImpossible = filters["permission"] !== undefined && permissions.length === 0;
      const page = await readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          isImpossible
            ? []
            : listRoleRows(transaction, {
                builtIn: filters["builtIn"] ?? [],
                permissions,
                ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
                ...request,
              }),
        valueOf: roleSortValueOf,
      });
      if (!page.isOk) return page;
      const roles = await loadRoles(context, { transaction, rows: page.value.rows });
      if (!roles.isOk) return roles;
      return ok({ ...page.value, rows: await addAssigneeCounts(transaction, roles.value) });
    },
  });
}
