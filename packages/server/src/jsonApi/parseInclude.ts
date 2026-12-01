import type { ListParameterInput } from "./interfaces/ListParameterInput.ts";
import { rejectUndeclared } from "./rejectUndeclared.ts";
import { splitList } from "./splitList.ts";

/**
 * Parses `include=teams,roles` into relationship names. Only declared
 * relationships, one level deep, are allowed; anything else is a `400`.
 */
export function parseInclude(input: ListParameterInput): string[] {
  if (input.value === undefined) return [];
  const paths = splitList(input.value);
  rejectUndeclared("include", paths, input.allowed);
  return paths;
}
