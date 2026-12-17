import { catalogPermissions } from "./catalogPermissions.ts";
import type { PermissionDefinition } from "../interfaces/PermissionDefinition.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { CatalogueInput } from "../interfaces/CatalogueInput.ts";
import { customerPermissionsOf } from "./customerPermissionsOf.ts";

/**
 * The permission catalogue of the request's tenant: the installation's
 * (`catalogPermissions`), then the permissions of the tenant's own customer
 * services (`customerPermissionsOf`), which no other tenant sees.
 */
export async function tenantCatalogPermissions(
  context: RequestContext,
  input: CatalogueInput,
): Promise<PermissionDefinition[]> {
  const customer =
    input.transaction === undefined
      ? await withTenantTransaction(context, {
          tenantId: requestTenantOf(context).id,
          work: customerPermissionsOf,
        })
      : await customerPermissionsOf(input.transaction);
  return [...catalogPermissions(context), ...customer];
}
