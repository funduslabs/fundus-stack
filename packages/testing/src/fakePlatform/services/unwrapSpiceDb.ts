import type { SpiceDbError } from "@fundusstack/authz";
import type { IResult } from "@fundusstack/core";

/**
 * Returns the value of a call of `@fundusstack/authz`, or throws its error as
 * an `Error` with `spiceDbStatus` (and `detail`), as the calls did before they
 * returned an `IResult`. A bridge until this code handles the `IResult` itself (FUN-265).
 *
 * @param result - The result of the call.
 * @returns The value of the call.
 */
export function unwrapSpiceDb<TValue>(result: IResult<TValue, SpiceDbError>): TValue {
  if (result.isOk) return result.value;
  throw Object.assign(new Error(result.error.detail, { cause: result.error.cause }), {
    spiceDbStatus: result.error.spiceDbStatus,
    detail: result.error.detail,
  });
}
