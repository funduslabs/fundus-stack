import type { IResult } from "@fundusstack/core";
import { type RequestError, toHttpError } from "@fundusstack/server";

/**
 * The value of a result of a reader or check of `@fundusstack/server`, or
 * its error thrown with `toHttpError`. A bridge until service-platform handles the results itself (FUN-268).
 * @param result The result of the reader or check.
 * @returns The value of the result.
 */
export function orThrowHttpError<TValue>(result: IResult<TValue, RequestError>): TValue {
  if (result.isOk) return result.value;
  throw toHttpError(result.error);
}
