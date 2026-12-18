import { checkBulkPermissions } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { tenantPermissionCheckOf } from "./tenantPermissionCheckOf.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import type { EffectivePermissionsInput } from "../interfaces/EffectivePermissionsInput.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Every permission of the tenant's catalogue (products' and its customer
 * services' included) a subject holds in the request's tenant, as SpiceDB
 * evaluates it: given directly, through roles (`member` included) and
 * through teams (`effectivePermissions`).
 */
export async function effectivePermissionIdsOf(
  context: RequestContext,
  input: EffectivePermissionsInput,
): Promise<IResult<string[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const catalogue = await tenantCatalogPermissions(context, input);
  if (!catalogue.isOk) return catalogue;
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: catalogue.value.map((permission) => ({
      ...tenantPermissionCheckOf({ tenantId: tenant.value.id, permission: permission.id }),
      subject: input.subject,
    })),
    consistency: { kind: "full" },
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  const { allowed } = result.value;
  return ok(catalogue.value.flatMap((permission, index) => (allowed[index] === true ? [permission.id] : [])));
}
