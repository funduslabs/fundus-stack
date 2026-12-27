import type { IError, IResult } from "@fundusstack/platform-sdk/core";

/** The value of a result, or its error thrown, which fails the step that called it. */
export function orThrow<TValue>(result: IResult<TValue, IError>): TValue {
  if (result.isOk) return result.value;
  throw new Error(`${result.error.code}: ${result.error.detail}`, { cause: result.error.cause });
}
