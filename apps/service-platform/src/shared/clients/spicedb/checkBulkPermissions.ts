import type { BulkCheckPair } from "./interfaces/BulkCheckPair.ts";
import { hasPermission } from "./hasPermission.ts";
import type { CheckBulkPermissionsInput } from "./interfaces/CheckBulkPermissionsInput.ts";
import type { CheckBulkPermissionsResult } from "./interfaces/CheckBulkPermissionsResult.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import type { ZedTokenResponse } from "./interfaces/ZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";
import { toApiCheck } from "./toApiCheck.ts";
import { toApiConsistency } from "./toApiConsistency.ts";

/**
 * Asks SpiceDB many permission questions at once, e.g. for a
 * tenant-filtered page of rows (ADR G-0011 §7.4.8). Fails when any single
 * check fails, as a `SpiceDbError` with status `400` for an invalid check.
 */
export async function checkBulkPermissions(
  context: SpiceDbContext,
  input: CheckBulkPermissionsInput,
): Promise<CheckBulkPermissionsResult> {
  if (input.checks.length === 0) return { allowed: [], checkedAt: "" };
  const response = await postSpiceDb<{
    readonly checkedAt: ZedTokenResponse;
    readonly pairs: readonly BulkCheckPair[];
  }>(context, {
    path: "/v1/permissions/checkbulk",
    body: { consistency: toApiConsistency(input.consistency), items: input.checks.map(toApiCheck) },
  });
  const allowed = response.pairs.map((pair) => {
    if (pair.error !== undefined) {
      // gRPC INVALID_ARGUMENT (3) and FAILED_PRECONDITION (9): the question itself is invalid.
      const invalid = pair.error.code === 3 || pair.error.code === 9;
      throw Object.assign(new Error(`SpiceDB bulk check failed: ${pair.error.message ?? ""}`), {
        spiceDbStatus: invalid ? 400 : 500,
      });
    }
    return hasPermission(pair.item?.permissionship);
  });
  return { allowed, checkedAt: response.checkedAt.token };
}
