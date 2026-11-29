import { hasPermission } from "./hasPermission.ts";
import type { CheckPermissionInput } from "./interfaces/CheckPermissionInput.ts";
import type { CheckPermissionResult } from "./interfaces/CheckPermissionResult.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import type { ZedTokenResponse } from "./interfaces/ZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";
import { toApiCheck } from "./toApiCheck.ts";
import { toApiConsistency } from "./toApiConsistency.ts";

/**
 * Asks SpiceDB whether a subject has a permission on a resource.
 */
export async function checkPermission(
  context: SpiceDbContext,
  input: CheckPermissionInput,
): Promise<CheckPermissionResult> {
  const response = await postSpiceDb<{
    readonly checkedAt: ZedTokenResponse;
    readonly permissionship?: string;
  }>(context, {
    path: "/v1/permissions/check",
    body: { consistency: toApiConsistency(input.consistency), ...toApiCheck(input) },
  });
  return { allowed: hasPermission(response.permissionship), checkedAt: response.checkedAt.token };
}
