import { FundusError } from "@fundusstack/platform-sdk/core";
import { LOCKOUT_CODES } from "../constants/LOCKOUT_CODES.ts";

/**
 * The refusal of a save that enforcing single sign-on caused: no active
 * identity provider, or no active break-glass user.
 *
 * @param error The error of the save, if any.
 * @returns The error, or `undefined` for any other outcome.
 */
export function lockoutOf(error: unknown): FundusError | undefined {
  const codes: readonly string[] = LOCKOUT_CODES;
  const isLockout = error instanceof FundusError && error.status === 409 && codes.includes(error.code);
  return isLockout ? error : undefined;
}
