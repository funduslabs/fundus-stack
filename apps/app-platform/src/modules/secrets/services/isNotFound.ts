import { FundusError } from "@fundusstack/platform-sdk/core";

/**
 * Whether a read failed because there is nothing at the address, or nothing the user may see.
 *
 * @param error The error of the read.
 * @returns `true` for `404`.
 */
export function isNotFound(error: unknown): boolean {
  return error instanceof FundusError && error.status === 404;
}
