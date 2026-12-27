import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IListParameter } from "../interfaces/IListParameter.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import { rejectUndeclared } from "./rejectUndeclared.ts";
import { splitList } from "./splitList.ts";

/**
 * Parses `include=teams,roles` into relationship names. Only declared
 * relationships, one level deep, are allowed; anything else is a `400`.
 *
 * @param input - The `include` values of the query and the relationships the operation declares.
 * @returns The names of the relationships to include, or `invalid_request` (`400`) for an undeclared one.
 */
export function parseInclude(input: IListParameter): IResult<string[], IRequestError> {
  if (input.value === undefined) return ok([]);
  const paths = splitList(input.value);
  const declared = rejectUndeclared("include", paths, input.allowed);
  return declared.isOk ? ok(paths) : declared;
}
