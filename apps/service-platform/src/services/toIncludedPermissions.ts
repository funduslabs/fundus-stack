import { type IResult, ok } from "@fundusstack/core";
import type { JsonApiResource, RequestError } from "@fundusstack/server";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import { isCustomerServiceSlug } from "./isCustomerServiceSlug.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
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
): Promise<IResult<JsonApiResource[], RequestError>> {
  const ids = [...new Set(input.permissionIds)];
  const ofCustomers = ids.some((id) => isCustomerServiceSlug(id.slice(0, Math.max(0, id.indexOf(".")))));
  const catalogue = ofCustomers ? await tenantCatalogPermissions(context, input) : undefined;
  if (catalogue !== undefined && !catalogue.isOk) return catalogue;
  return ok(
    ids.flatMap((id) => {
      const permission =
        catalogue === undefined
          ? findCatalogPermission(context, id)
          : catalogue.value.find((candidate) => candidate.id === id);
      return permission === undefined ? [] : [toPermissionResource(context, permission)];
    }),
  );
}
