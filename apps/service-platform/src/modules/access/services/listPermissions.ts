import type { IResult } from "@fundusstack/platform-sdk/core";
import {
  type IListPage,
  pageRowsInMemory,
  parseFilters,
  readListPage,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IPermissionDefinition } from "../../../interfaces/IPermissionDefinition.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import type { IListPermissionsQuery } from "../interfaces/IListPermissionsQuery.ts";

/**
 * Lists the catalogue of permissions that can be given, by id: the
 * platform's own, those of the products whose manifests are known and
 * those of the organization's own customer services, which no other
 * organization sees. `filter[namespace]` keeps namespaces (`platform`, a
 * product's or a customer service's slug),
 * `filter[product]` the permissions of products by slug. Needs
 * `platform.view_directory` (`403`).
 *
 * @param context - The request.
 * @param query - The validated query.
 * @returns The page of permissions, or why it cannot be read.
 */
export async function listPermissions(
  context: IRequestContext,
  query: IListPermissionsQuery,
): Promise<IResult<IListPage<IPermissionDefinition>, IRequestError>> {
  const filters = parseFilters(query);
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const namespaces = filters["namespace"];
  const products = filters["product"];
  const all = await tenantCatalogPermissions(context, {});
  if (!all.isOk) return all;
  const catalogue = all.value.filter(
    (permission) =>
      (namespaces === undefined || namespaces.includes(permission.namespace)) &&
      (products === undefined || (permission.product !== undefined && products.includes(permission.product))),
  );
  return readListPage<IPermissionDefinition>({
    query,
    sortable: [],
    defaultSort: [],
    timestampFields: [],
    readRows: async (request) =>
      pageRowsInMemory({ rows: catalogue, request, valueOf: (permission) => permission.id }),
    valueOf: (permission) => permission.id,
  });
}
