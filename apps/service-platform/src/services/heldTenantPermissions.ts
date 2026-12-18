import { checkBulkPermissions } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { authorizationConsistency } from "../constants/authorizationConsistency.ts";
import type { TenantPermission } from "../interfaces/TenantPermission.ts";
import type { TenantPermissionsInput } from "../interfaces/TenantPermissionsInput.ts";
import { subjectOf } from "./subjectOf.ts";
import { tenantPermissionCheckOf } from "./tenantPermissionCheckOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Which of several tenant-wide rights the request's principal holds, in
 * one SpiceDB bulk check. A principal without a subject in the tenant
 * holds none.
 */
export async function heldTenantPermissions(
  context: RequestContext,
  input: TenantPermissionsInput,
): Promise<IResult<Set<TenantPermission>, IRequestError>> {
  const subject = subjectOf(context);
  const tenant = context.tenant;
  if (subject === undefined || tenant === undefined || input.permissions.length === 0) return ok(new Set());
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: input.permissions.map((permission) => ({
      ...tenantPermissionCheckOf({ tenantId: tenant.id, permission }),
      subject,
    })),
    consistency: authorizationConsistency,
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  const { allowed } = result.value;
  return ok(new Set(input.permissions.filter((_permission, index) => allowed[index] === true)));
}
