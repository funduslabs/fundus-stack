import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IJsonApiResource, IRequestError } from "@fundusstack/server-sdk/http";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import { isCustomerServiceSlug } from "./isCustomerServiceSlug.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IToIncludedPermissionsArgs } from "../interfaces/IToIncludedPermissionsArgs.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";
import { toPermissionResource } from "./toPermissionResource.ts";

/**
 * The `permissions` resources of permission ids of the tenant's catalogue,
 * once each, for `included`. Only ids of customer services' permissions
 * read the catalogue from the database.
 *
 * @param context - The request context with the tenant.
 * @param input - The permission ids, duplicates allowed, and the transaction of the tenant.
 * @returns The resources, or the error of reading the catalogue.
 */
export async function toIncludedPermissions(
  context: IRequestContext,
  input: IToIncludedPermissionsArgs,
): Promise<IResult<IJsonApiResource[], IRequestError>> {
  const ids = [...new Set(input.permissionIds)];
  const hasCustomerPermissions = ids.some((id) =>
    isCustomerServiceSlug(id.slice(0, Math.max(0, id.indexOf(".")))),
  );
  const catalogue = hasCustomerPermissions ? await tenantCatalogPermissions(context, input) : undefined;
  if (catalogue !== undefined && !catalogue.isOk) return catalogue;
  return ok(
    ids.flatMap((id) => {
      const permission =
        catalogue === undefined
          ? findCatalogPermission(id)
          : catalogue.value.find((candidate) => candidate.id === id);
      return permission === undefined ? [] : [toPermissionResource(context, permission)];
    }),
  );
}
