import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { hasPermission } from "../services/hasPermission.ts";
import type { ICheckPermissionArgs } from "../interfaces/ICheckPermissionArgs.ts";
import type { ICheckPermissionResult } from "../interfaces/ICheckPermissionResult.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import type { IZedTokenResponse } from "../interfaces/IZedTokenResponse.ts";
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
  context: ISpiceDbContext,
  input: ICheckPermissionArgs,
): Promise<IResult<ICheckPermissionResult, ISpiceDbError>> {
  const response = await postSpiceDb<{
    readonly checkedAt: IZedTokenResponse;
    readonly permissionship?: string;
  }>(context, {
    path: "/v1/permissions/check",
    body: { consistency: toApiConsistency(input.consistency), ...toApiCheck(input) },
  });
  if (!response.isOk) return response;
  return ok({
    isAllowed: hasPermission(response.value.permissionship),
    checkedAt: response.value.checkedAt.token,
  });
}
