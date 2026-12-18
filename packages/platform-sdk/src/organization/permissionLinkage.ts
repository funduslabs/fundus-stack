import type { ApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import { requireIds } from "../http/requireIds.ts";
import { requirePermissionId } from "../http/requirePermissionId.ts";

/** The resource identifiers of permissions, each id checked. */
export function permissionLinkage(
  ids: readonly string[],
): IResult<{ type: "permissions"; id: string }[], ApiError> {
  const checked = requireIds(ids, requirePermissionId);
  return checked.isOk ? ok(checked.value.map((id) => ({ type: "permissions" as const, id }))) : checked;
}
