import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { pageRowsInMemory } from "../../../http/jsonApi/pageRowsInMemory.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import {
  catalogPermissions,
  hasTenantPermission,
  type PermissionDefinition,
} from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListPermissionsInput } from "../interfaces/ListPermissionsInput.ts";

/**
 * Lists the catalogue of permissions that can be given, by id: the
 * platform's own and those of the products whose manifests are known.
 * `filter[namespace]` keeps namespaces (`platform` or a product's),
 * `filter[product]` the permissions of products by slug. Members see it;
 * for others the list is empty.
 */
export async function listPermissions(
  context: RequestContext,
  query: ListPermissionsInput,
): Promise<ListPage<PermissionDefinition>> {
  const filters = parseFilters(query);
  const visible = await hasTenantPermission(context, { permission: "member" });
  const namespaces = filters["namespace"];
  const products = filters["product"];
  const catalogue = catalogPermissions(context).filter(
    (permission) =>
      visible &&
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
