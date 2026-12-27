import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * Fails with `400` `invalid_request` for the first value that the operation does
 * not declare for a query parameter.
 *
 * @param parameter - The name of the query parameter, named in the error.
 * @param values - The values the request sends for it.
 * @param allowed - The values the operation declares for it.
 * @returns Nothing when every value is declared, or `invalid_request` (`400`) naming the first one that is not.
 */
export function rejectUndeclared(
  parameter: string,
  values: readonly string[],
  allowed: readonly string[],
): IResult<void, IRequestError> {
  const undeclared = values.find((value) => !allowed.includes(value));
  if (undeclared === undefined) return ok(undefined);
  return err({
    code: "invalid_request",
    detail: `${parameter} does not support "${undeclared}".`,
    source: { parameter },
  });
}
