import { checkBulkPermissions } from "@fundusstack/authz";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { authorizationConsistency } from "./authorizationConsistency.ts";
import type { TenantPermission } from "./interfaces/TenantPermission.ts";
import type { TenantPermissionsInput } from "./interfaces/TenantPermissionsInput.ts";
import { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";
import { subjectOf } from "./subjectOf.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Which of several tenant-wide rights the request's principal holds, in
 * one SpiceDB bulk check. A principal without a subject in the tenant
 * holds none.
 */
export async function heldTenantPermissions(
  context: RequestContext,
  input: TenantPermissionsInput,
): Promise<Set<TenantPermission>> {
  const subject = subjectOf(context);
  const tenant = context.tenant;
  if (subject === undefined || tenant === undefined || input.permissions.length === 0) return new Set();
  const result = unwrapSpiceDb(
    await checkBulkPermissions(context, {
      checks: input.permissions.map((permission) => ({
        resource: { type: "tenant", id: tenant.id },
        permission: spiceDbPermissionOf(permission),
        subject,
      })),
      consistency: authorizationConsistency,
    }),
  );
  return new Set(input.permissions.filter((_permission, index) => result.allowed[index] === true));
}
