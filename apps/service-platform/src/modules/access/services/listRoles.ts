import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListRolesInput } from "../interfaces/ListRolesInput.ts";
import type { Role } from "../interfaces/Role.ts";
import { roleSortValueOf } from "../mappers/roleSortValueOf.ts";
import { listRoleRows } from "../repositories/listRoleRows.ts";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import { loadRoles } from "./loadRoles.ts";

/**
 * Lists the roles of the organization with their permissions, filtered,
 * sorted and paged; by default oldest first, so the built-in roles lead.
 * Without `platform.view_access` the list is empty.
 */
export async function listRoles(context: RequestContext, query: ListRolesInput): Promise<ListPage<Role>> {
  const tenantId = requestTenantOf(context).id;
  const filters = parseFilters(query);
  const visible = await hasTenantPermission(context, { permission: "platform.view_access" });
  const permissions = (filters["permission"] ?? []).filter((id) => findCatalogPermission(id) !== undefined);
  const impossible = filters["permission"] !== undefined && permissions.length === 0;
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const page = await readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          !visible || impossible
            ? []
            : listRoleRows(transaction, {
                builtIn: filters["builtIn"] ?? [],
                permissions,
                ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
                ...request,
              }),
        valueOf: roleSortValueOf,
      });
      return { ...page, rows: await loadRoles(context, { transaction, rows: page.rows }) };
    },
  });
}
