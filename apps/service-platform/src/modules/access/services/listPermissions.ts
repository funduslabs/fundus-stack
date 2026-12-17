import { pageRowsInMemory, parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import type { PermissionDefinition } from "../../../shared/authorization/interfaces/PermissionDefinition.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import type { ListPermissionsInput } from "../interfaces/ListPermissionsInput.ts";

/**
 * Lists the catalogue of permissions that can be given, by id: the
 * platform's own, those of the products whose manifests are known and
 * those of the organization's own customer services, which no other
 * organization sees. `filter[namespace]` keeps namespaces (`platform`, a
 * product's or a customer service's slug),
 * `filter[product]` the permissions of products by slug. Needs
 * `platform.view_directory` (`403`).
 */
export async function listPermissions(
  context: RequestContext,
  query: ListPermissionsInput,
): Promise<ListPage<PermissionDefinition>> {
  const filters = parseFilters(query);
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  const namespaces = filters["namespace"];
  const products = filters["product"];
  const catalogue = (await tenantCatalogPermissions(context, {})).filter(
    (permission) =>
      (namespaces === undefined || namespaces.includes(permission.namespace)) &&
      (products === undefined || (permission.product !== undefined && products.includes(permission.product))),
  );
  return readListPage<PermissionDefinition>({
    query,
    sortable: [],
    defaultSort: [],
    timestampFields: [],
    readRows: async (request) =>
      pageRowsInMemory({ rows: catalogue, request, valueOf: (permission) => permission.id }),
    valueOf: (permission) => permission.id,
  });
}
