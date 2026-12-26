import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IRequestError, toHttpError } from "@fundusstack/server-sdk/http";

/**
 * The value of a result, or its error thrown with `toHttpError`, as the file
 * route of a service does.
 */
export function orThrow<TValue>(result: IResult<TValue, IRequestError>): TValue {
  if (result.isOk) return result.value;
  throw toHttpError(result.error);
}
