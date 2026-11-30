import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import {
  hasTenantPermission,
  platformPermissions,
  type PlatformPermissionDefinition,
} from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListPermissionsInput } from "../interfaces/ListPermissionsInput.ts";

/**
 * Lists the catalogue of permissions that can be given, by id: the
 * platform's own (products add theirs with the registry). `filter[product]`
 * matches only product permissions. Members see it; for others the list
 * is empty.
 */
export async function listPermissions(
  context: RequestContext,
  query: ListPermissionsInput,
): Promise<ListPage<PlatformPermissionDefinition>> {
  const filters = parseFilters(query);
  const visible = await hasTenantPermission(context, { permission: "member" });
  const namespaces = filters["namespace"] ?? [];
  const catalogue = platformPermissions.filter(
    (permission) =>
      visible &&
      filters["product"] === undefined &&
      (namespaces.length === 0 || namespaces.includes("platform")) &&
      permission.id.startsWith("platform."),
  );
  return readListPage<PlatformPermissionDefinition>({
    query,
    sortable: [],
    defaultSort: [],
    timestampFields: [],
    readRows: async (request) => {
      const ascending = request.sort[0]?.direction !== "descending";
      const after = request.cursor?.[0];
      return catalogue
        .filter((permission) =>
          after === undefined ? true : ascending ? permission.id > after : permission.id < after,
        )
        .toSorted((left, right) => (left.id < right.id === ascending ? -1 : 1))
        .slice(0, request.limit);
    },
    valueOf: (permission) => permission.id,
  });
}
