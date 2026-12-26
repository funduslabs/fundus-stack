import { FundusError } from "@fundusstack/platform-sdk/core";

/**
 * Whether a failure is a `FundusError` with one of the HTTP statuses.
 *
 * @param failure What a request rejected with.
 * @param statuses The statuses, e.g. `401` and `404`.
 * @returns Whether it has one of them.
 */
export function hasStatus(failure: unknown, ...statuses: readonly number[]): boolean {
  return failure instanceof FundusError && statuses.includes(failure.status);
}
