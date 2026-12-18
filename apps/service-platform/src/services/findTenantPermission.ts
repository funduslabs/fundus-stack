import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import type { PermissionDefinition } from "../interfaces/PermissionDefinition.ts";
import { isCustomerServiceSlug } from "./isCustomerServiceSlug.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { CataloguePermissionInput } from "../interfaces/CataloguePermissionInput.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";

/**
 * The permission with this id in the catalogue of the request's tenant
 * (`tenantCatalogPermissions`), or `undefined`. Only the id of a customer
 * service's permission (`x-…`) reads the database.
 */
export async function findTenantPermission(
  context: RequestContext,
  input: CataloguePermissionInput,
): Promise<IResult<PermissionDefinition | undefined, RequestError>> {
  const slug = input.permissionId.slice(0, Math.max(0, input.permissionId.indexOf(".")));
  if (!isCustomerServiceSlug(slug)) return ok(findCatalogPermission(context, input.permissionId));
  const catalogue = await tenantCatalogPermissions(context, input);
  if (!catalogue.isOk) return catalogue;
  return ok(catalogue.value.find((permission) => permission.id === input.permissionId));
}
