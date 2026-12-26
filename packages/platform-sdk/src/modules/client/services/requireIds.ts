import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";

/**
 * Refuses an empty list of ids and checks each with `requireOne` before it is sent.
 *
 * @param ids - The ids to send.
 * @param requireOne - The check of a single id, which returns the id or the error that refuses it.
 * @returns A copy of the ids, or `bad_request` for an empty list, or the first error of `requireOne`.
 */
export function requireIds(
  ids: readonly string[],
  requireOne: (id: string) => IResult<string, IApiError>,
): IResult<string[], IApiError> {
  if (ids.length === 0) return err(platformError("bad_request", "Name at least one role or permission."));
  const refused = ids.map(requireOne).find((id) => !id.isOk);
  return refused !== undefined && !refused.isOk ? refused : ok([...ids]);
}
