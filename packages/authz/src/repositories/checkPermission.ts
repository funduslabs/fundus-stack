import { type IResult, ok } from "@fundusstack/core";
import { hasPermission } from "../services/hasPermission.ts";
import type { CheckPermissionInput } from "../interfaces/CheckPermissionInput.ts";
import type { CheckPermissionResult } from "../interfaces/CheckPermissionResult.ts";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import type { ZedTokenResponse } from "../interfaces/ZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";
import { toApiCheck } from "../services/toApiCheck.ts";
import { toApiConsistency } from "../services/toApiConsistency.ts";

/**
 * Asks SpiceDB whether a subject has a permission on a resource.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The resource, permission, subject and consistency.
 * @returns Whether it is allowed and the ZedToken, or the `SpiceDbError` of the call.
 */
export async function checkPermission(
  context: SpiceDbContext,
  input: CheckPermissionInput,
): Promise<IResult<CheckPermissionResult, SpiceDbError>> {
  const response = await postSpiceDb<{
    readonly checkedAt: ZedTokenResponse;
    readonly permissionship?: string;
  }>(context, {
    path: "/v1/permissions/check",
    body: { consistency: toApiConsistency(input.consistency), ...toApiCheck(input) },
  });
  if (!response.isOk) return response;
  return ok({
    allowed: hasPermission(response.value.permissionship),
    checkedAt: response.value.checkedAt.token,
  });
}
