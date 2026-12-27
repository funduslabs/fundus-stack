import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import { isCustomerServiceSlug } from "./isCustomerServiceSlug.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IFindTenantPermissionArgs } from "../interfaces/IFindTenantPermissionArgs.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";

/**
 * The permission with this id in the catalogue of the request's tenant
 * (`tenantCatalogPermissions`), or `undefined`. Only the id of a customer
 * service's permission (`x-…`) reads the database.
 *
 * @param context - The request context with the tenant.
 * @param input - The id of the permission and the transaction of the tenant.
 * @returns The definition or `undefined`, or the error of reading the catalogue.
 */
export async function findTenantPermission(
  context: IRequestContext,
  input: IFindTenantPermissionArgs,
): Promise<IResult<IPermissionDefinition | undefined, IRequestError>> {
  const slug = input.permissionId.slice(0, Math.max(0, input.permissionId.indexOf(".")));
  if (!isCustomerServiceSlug(slug)) return ok(findCatalogPermission(input.permissionId));
  const catalogue = await tenantCatalogPermissions(context, input);
  if (!catalogue.isOk) return catalogue;
  return ok(catalogue.value.find((permission) => permission.id === input.permissionId));
}
