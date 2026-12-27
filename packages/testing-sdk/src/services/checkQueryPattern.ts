import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/**
 * `400` `invalid_request` with `source.parameter` when a query parameter
 * is missing though required, or does not match its pattern of the
 * platform's API document.
 *
 * @param query - The query parameters of the request.
 * @param input - The parameter's name, its pattern and whether it is required.
 * @returns Nothing when the parameter is fine, otherwise `invalid_request`.
 */
export function checkQueryPattern(
  query: URLSearchParams,
  input: { readonly name: string; readonly pattern: RegExp; readonly isRequired: boolean },
): IResult<void, IFakeError> {
  const value = query.get(input.name);
  if (value === null ? !input.isRequired : input.pattern.test(value)) return ok(undefined);
  return err({
    code: "invalid_request",
    detail:
      value === null ? `${input.name} is required.` : `${input.name} must match ${String(input.pattern)}.`,
    source: { parameter: input.name },
  });
}
