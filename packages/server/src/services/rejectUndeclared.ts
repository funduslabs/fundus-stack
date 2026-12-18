import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "../interfaces/RequestError.ts";

/**
 * Fails with `400` `invalid_request` for the first value that the operation does
 * not declare for a query parameter.
 */
export function rejectUndeclared(
  parameter: string,
  values: readonly string[],
  allowed: readonly string[],
): IResult<void, RequestError> {
  const undeclared = values.find((value) => !allowed.includes(value));
  if (undeclared === undefined) return ok(undefined);
  return err({
    code: "invalid_request",
    detail: `${parameter} does not support "${undeclared}".`,
    source: { parameter },
  });
}
