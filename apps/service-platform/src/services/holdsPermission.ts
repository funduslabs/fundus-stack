import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasResourcePermission } from "./hasResourcePermission.ts";
import type { PermissionIdInput } from "../interfaces/PermissionIdInput.ts";
import { tenantPermissionCheckOf } from "./tenantPermissionCheckOf.ts";

/**
 * Whether the request's principal holds a permission of the catalogue by
 * id in the request's tenant, product permissions included
 * (`notes.use` is `tenant#notes_use`, true only while the product is
 * enabled), and those of the tenant's customer services
 * (`tenantPermissionCheckOf`).
 */
export async function holdsPermission(context: RequestContext, input: PermissionIdInput): Promise<boolean> {
  const tenant = context.tenant;
  if (tenant === undefined) return false;
  return hasResourcePermission(
    context,
    tenantPermissionCheckOf({ tenantId: tenant.id, permission: input.permissionId }),
  );
}
