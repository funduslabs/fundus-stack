import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { requireIds } from "./requireIds.ts";
import { requirePermissionId } from "./requirePermissionId.ts";

/**
 * The resource identifiers of permissions, each id checked.
 *
 * @param ids - The permission ids to send; at least one.
 * @returns The `permissions` resource identifiers, or `bad_request` for an empty list or a malformed id.
 */
export function permissionLinkage(
  ids: readonly string[],
): IResult<{ type: "permissions"; id: string }[], IApiError> {
  const checked = requireIds(ids, requirePermissionId);
  return checked.isOk ? ok(checked.value.map((id) => ({ type: "permissions" as const, id }))) : checked;
}
