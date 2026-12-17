import type { JsonApiResource } from "@fundusstack/server";
import { findCatalogPermission } from "../shared/authorization/findCatalogPermission.ts";
import { isCustomerServiceSlug } from "../shared/isCustomerServiceSlug.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import type { IncludedPermissionsInput } from "../interfaces/IncludedPermissionsInput.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";
import { toPermissionResource } from "./toPermissionResource.ts";

/**
 * The `permissions` resources of permission ids of the tenant's catalogue,
 * once each, for `included`. Only ids of customer services' permissions
 * read the catalogue from the database.
 */
export async function toIncludedPermissions(
  context: RequestContext,
  input: IncludedPermissionsInput,
): Promise<JsonApiResource[]> {
  const ids = [...new Set(input.permissionIds)];
  const ofCustomers = ids.some((id) => isCustomerServiceSlug(id.slice(0, Math.max(0, id.indexOf(".")))));
  const catalogue = ofCustomers ? await tenantCatalogPermissions(context, input) : undefined;
  return ids.flatMap((id) => {
    const permission =
      catalogue === undefined
        ? findCatalogPermission(context, id)
        : catalogue.find((candidate) => candidate.id === id);
    return permission === undefined ? [] : [toPermissionResource(context, permission)];
  });
}
