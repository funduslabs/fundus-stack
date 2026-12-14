import type { IResult } from "../interfaces/IResult.ts";

/**
 * Creates the result of a failure.
 *
 * @param error - Why the function failed.
 * @returns The failed result.
 */
export function err<TError>(error: TError): IResult<never, TError> {
  return { isOk: false, error };
}
