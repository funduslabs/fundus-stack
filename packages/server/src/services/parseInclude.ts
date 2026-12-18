import { type IResult, ok } from "@fundusstack/core";
import type { ListParameterInput } from "../interfaces/ListParameterInput.ts";
import type { RequestError } from "../interfaces/RequestError.ts";
import { rejectUndeclared } from "./rejectUndeclared.ts";
import { splitList } from "./splitList.ts";

/**
 * Parses `include=teams,roles` into relationship names. Only declared
 * relationships, one level deep, are allowed; anything else is a `400`.
 */
export function parseInclude(input: ListParameterInput): IResult<string[], RequestError> {
  if (input.value === undefined) return ok([]);
  const paths = splitList(input.value);
  const declared = rejectUndeclared("include", paths, input.allowed);
  return declared.isOk ? ok(paths) : declared;
}
