import { FundusError, type IError, type IResult } from "@fundusstack/core";

/** The value of a result, or its error thrown as a `FundusError`. */
export function orThrow<TValue>(result: IResult<TValue, IError>): TValue {
  if (result.isOk) return result.value;
  throw new FundusError(result.error.code, result.error.detail, { cause: result.error.cause });
}
