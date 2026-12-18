import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListRolesInput } from "../interfaces/ListRolesInput.ts";
import type { Role } from "../../../interfaces/Role.ts";
import { roleSortValueOf } from "./roleSortValueOf.ts";
import { listRoleRows } from "../repositories/listRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the roles of the organization with their permissions, filtered,
 * sorted and paged; by default oldest first, so the built-in roles lead.
 * Needs
 * `platform.view_access` (`403`).
 */
export async function listRoles(context: RequestContext, query: ListRolesInput): Promise<ListPage<Role>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const filters = parseFilters(query);
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_access" }));
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const known = new Set(
        orThrowHttpError(await tenantCatalogPermissions(context, { transaction })).map(
          (permission) => permission.id,
        ),
      );
      const permissions = (filters["permission"] ?? []).filter((id) => known.has(id));
      const impossible = filters["permission"] !== undefined && permissions.length === 0;
      const page = await readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          impossible
            ? []
            : listRoleRows(transaction, {
                builtIn: filters["builtIn"] ?? [],
                permissions,
                ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
                ...request,
              }),
        valueOf: roleSortValueOf,
      });
      return { ...page, rows: orThrowHttpError(await loadRoles(context, { transaction, rows: page.rows })) };
    },
  });
}
