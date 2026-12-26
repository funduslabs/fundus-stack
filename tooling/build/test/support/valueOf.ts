import type { IError, IResult } from "@fundusstack/platform-sdk/core";

/** The value of a result; a failed result fails the test. */
export function valueOf<TValue>(result: IResult<TValue, IError>): TValue {
  if (!result.isOk) throw new Error(result.error.detail);
  return result.value;
}
