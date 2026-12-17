import { type ListParameterInput, parseInclude as parseIncludeResult } from "@fundusstack/server";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `parseInclude` of `@fundusstack/server`, throwing its error. */
export function parseInclude(input: ListParameterInput): string[] {
  return orThrowHttpError(parseIncludeResult(input));
}
