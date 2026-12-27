import { FundusError } from "../errors/FundusError.ts";

/**
 * Whether a value is a `FundusError`.
 *
 * @param value - The value to check.
 * @returns `true` for a `FundusError`.
 * @deprecated Return an `IResult` with an `IError` instead.
 */
export function isFundusError(value: unknown): value is FundusError {
  return value instanceof FundusError;
}
