import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { requireId } from "./requireId.ts";
import { requireIds } from "./requireIds.ts";

/**
 * The resource identifiers of roles, each id checked.
 *
 * @param ids - The role ids to send; at least one.
 * @returns The `roles` resource identifiers, or `bad_request` for an empty list or an id that is not a UUID.
 */
export function roleLinkage(ids: readonly string[]): IResult<{ type: "roles"; id: string }[], IApiError> {
  const checked = requireIds(ids, (id) => requireId(id, "role"));
  return checked.isOk ? ok(checked.value.map((id) => ({ type: "roles" as const, id }))) : checked;
}
