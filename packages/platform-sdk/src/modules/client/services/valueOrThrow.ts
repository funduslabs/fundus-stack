import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { FundusError } from "../../core/errors/FundusError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";

/**
 * The value of a result, or its error thrown as a `FundusError`, for the
 * `queryFn` of a hook: TanStack Query takes a failure only as a thrown
 * error (07 Code style § 7.10 (2)).
 *
 * @param result The result of a call of the client.
 * @returns The value.
 */
export function valueOrThrow<TValue>(result: IResult<TValue, IApiError>): TValue {
  if (result.isOk) return result.value;
  const { code, detail, status, errors, retryAfter, cause } = result.error;
  throw new FundusError(code, detail, {
    status,
    details: { errors, ...(retryAfter === undefined ? {} : { retryAfter }) },
    ...(cause === undefined ? {} : { cause }),
  });
}
