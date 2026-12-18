import type { IApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import { requireId } from "./requireId.ts";
import { requireIds } from "./requireIds.ts";

/** The resource identifiers of roles, each id checked. */
export function roleLinkage(ids: readonly string[]): IResult<{ type: "roles"; id: string }[], IApiError> {
  const checked = requireIds(ids, (id) => requireId(id, "role"));
  return checked.isOk ? ok(checked.value.map((id) => ({ type: "roles" as const, id }))) : checked;
}
