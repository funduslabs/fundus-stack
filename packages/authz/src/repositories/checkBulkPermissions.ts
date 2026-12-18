import { err, type IResult, ok } from "@fundusstack/core";
import type { IBulkCheckPair } from "../interfaces/IBulkCheckPair.ts";
import { hasPermission } from "../services/hasPermission.ts";
import type { ICheckBulkPermissionsArgs } from "../interfaces/ICheckBulkPermissionsArgs.ts";
import type { ICheckBulkPermissionsResult } from "../interfaces/ICheckBulkPermissionsResult.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import type { IZedTokenResponse } from "../interfaces/IZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";
import { toApiCheck } from "../services/toApiCheck.ts";
import { toApiConsistency } from "../services/toApiConsistency.ts";

/**
 * Asks SpiceDB many permission questions at once, e.g. for a
 * tenant-filtered page of rows (ADR G-0011 §7.4.8). Fails when any single
 * check fails, as a `SpiceDbError` with status `400` for an invalid check.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The checks and consistency.
 * @returns Whether each check is allowed and the ZedToken, or the `SpiceDbError`.
 */
export async function checkBulkPermissions(
  context: ISpiceDbContext,
  input: ICheckBulkPermissionsArgs,
): Promise<IResult<ICheckBulkPermissionsResult, ISpiceDbError>> {
  if (input.checks.length === 0) return ok({ allowed: [], checkedAt: "" });
  const response = await postSpiceDb<{
    readonly checkedAt: IZedTokenResponse;
    readonly pairs: readonly IBulkCheckPair[];
  }>(context, {
    path: "/v1/permissions/checkbulk",
    body: { consistency: toApiConsistency(input.consistency), items: input.checks.map(toApiCheck) },
  });
  if (!response.isOk) return response;
  const failed = response.value.pairs.find((pair) => pair.error !== undefined)?.error;
  if (failed !== undefined) {
    // gRPC INVALID_ARGUMENT (3) and FAILED_PRECONDITION (9): the question itself is invalid.
    const isInvalid = failed.code === 3 || failed.code === 9;
    return err({
      spiceDbStatus: isInvalid ? 400 : 500,
      detail: `SpiceDB bulk check failed: ${failed.message ?? ""}`,
    });
  }
  return ok({
    allowed: response.value.pairs.map((pair) => hasPermission(pair.item?.permissionship)),
    checkedAt: response.value.checkedAt.token,
  });
}
