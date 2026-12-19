import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { catalogPermissions } from "./catalogPermissions.ts";
import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { ITenantCatalogPermissionsArgs } from "../interfaces/ITenantCatalogPermissionsArgs.ts";
import { customerPermissionsOf } from "./customerPermissionsOf.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The permission catalogue of the request's tenant: the installation's
 * (`catalogPermissions`), then the permissions of the tenant's own customer
 * services (`customerPermissionsOf`), which no other tenant sees.
 */
export async function tenantCatalogPermissions(
  context: IRequestContext,
  input: ITenantCatalogPermissionsArgs,
): Promise<IResult<IPermissionDefinition[], IRequestError>> {
  if (input.transaction !== undefined) {
    return ok([
      ...catalogPermissions(useProductRegistry()),
      ...(await customerPermissionsOf(input.transaction)),
    ]);
  }
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const customer = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: customerPermissionsOf,
  });
  return ok([...catalogPermissions(useProductRegistry()), ...customer]);
}
