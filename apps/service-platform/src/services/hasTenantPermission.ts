import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasResourcePermission } from "./hasResourcePermission.ts";
import type { TenantPermissionInput } from "../interfaces/TenantPermissionInput.ts";
import { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";

/**
 * Whether the request's principal holds a tenant-wide right in the
 * request's tenant. Without a tenant it holds none.
 */
export async function hasTenantPermission(
  context: RequestContext,
  input: TenantPermissionInput,
): Promise<boolean> {
  const tenant = context.tenant;
  if (tenant === undefined) return false;
  return hasResourcePermission(context, {
    resource: { type: "tenant", id: tenant.id },
    permission: spiceDbPermissionOf(input.permission),
  });
}
