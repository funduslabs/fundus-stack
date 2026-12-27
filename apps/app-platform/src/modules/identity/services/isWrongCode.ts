import { FundusError } from "@fundusstack/platform-sdk/core";

/**
 * Whether the platform refused a code the user entered (`422`).
 *
 * @param error What a confirmation threw.
 * @returns `true` for a wrong or expired code.
 */
export function isWrongCode(error: unknown): boolean {
  return error instanceof FundusError && error.status === 422;
}
