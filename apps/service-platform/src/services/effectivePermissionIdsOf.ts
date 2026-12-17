import { checkBulkPermissions } from "@fundusstack/authz";
import { tenantPermissionCheckOf } from "../shared/authorization/tenantPermissionCheckOf.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../shared/requestTenantOf.ts";
import { unwrapSpiceDb } from "../shared/authorization/unwrapSpiceDb.ts";
import type { EffectivePermissionsInput } from "../interfaces/EffectivePermissionsInput.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";

/**
 * Every permission of the tenant's catalogue (products' and its customer
 * services' included) a subject holds in the request's tenant, as SpiceDB
 * evaluates it: given directly, through roles (`member` included) and
 * through teams (`effectivePermissions`).
 */
export async function effectivePermissionIdsOf(
  context: RequestContext,
  input: EffectivePermissionsInput,
): Promise<string[]> {
  const tenantId = requestTenantOf(context).id;
  const catalogue = await tenantCatalogPermissions(context, input);
  const result = unwrapSpiceDb(
    await checkBulkPermissions(context, {
      checks: catalogue.map((permission) => ({
        ...tenantPermissionCheckOf({ tenantId, permission: permission.id }),
        subject: input.subject,
      })),
      consistency: { kind: "full" },
    }),
  );
  return catalogue.flatMap((permission, index) => (result.allowed[index] === true ? [permission.id] : []));
}
