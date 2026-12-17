import { findCatalogPermission } from "../shared/authorization/findCatalogPermission.ts";
import type { PermissionDefinition } from "../shared/authorization/interfaces/PermissionDefinition.ts";
import { isCustomerServiceSlug } from "../shared/isCustomerServiceSlug.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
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
): Promise<PermissionDefinition | undefined> {
  const slug = input.permissionId.slice(0, Math.max(0, input.permissionId.indexOf(".")));
  if (!isCustomerServiceSlug(slug)) return findCatalogPermission(context, input.permissionId);
  const catalogue = await tenantCatalogPermissions(context, input);
  return catalogue.find((permission) => permission.id === input.permissionId);
}
