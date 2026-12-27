import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import type { ITenantPermission } from "../interfaces/ITenantPermission.ts";
import type { IHeldTenantPermissionsArgs } from "../interfaces/IHeldTenantPermissionsArgs.ts";
import { countAuthzCheck } from "./countAuthzCheck.ts";
import { subjectOf } from "./subjectOf.ts";
import { tenantPermissionCheckOf } from "./tenantPermissionCheckOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Which of several tenant-wide rights the request's principal holds, in
 * one SpiceDB bulk check. A principal without a subject in the tenant
 * holds none.
 *
 * @param context - The request context with the principal and the tenant.
 * @typeParam TPermission - The type of the permissions.
 * @param input - The tenant-wide permissions to check.
 * @returns The permissions held, or the error of SpiceDB.
 */
export async function heldTenantPermissions<TPermission extends string = ITenantPermission>(
  context: IRequestContext,
  input: IHeldTenantPermissionsArgs<TPermission>,
): Promise<IResult<Set<TPermission>, IRequestError>> {
  const subject = subjectOf(context);
  const tenant = context.tenant;
  if (subject === undefined || tenant === undefined || input.permissions.length === 0) return ok(new Set());
  countAuthzCheck("tenant", AUTHORIZATION_CONSISTENCY);
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: input.permissions.map((permission) => ({
      ...tenantPermissionCheckOf({ tenantId: tenant.id, permission }),
      subject,
    })),
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  const { allowed } = result.value;
  return ok(new Set(input.permissions.filter((_permission, index) => allowed[index] === true)));
}
