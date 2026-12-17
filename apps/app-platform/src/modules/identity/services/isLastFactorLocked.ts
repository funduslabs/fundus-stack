import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";

/**
 * Whether the platform keeps an app because it is the user's last active
 * one while MFA is required: always for an emergency account, and when the
 * organization requires it.
 *
 * @param factor The app in question.
 * @param factors Every app of the user.
 * @param isRequired MFA is required for this user.
 * @returns `true` when removing it would be refused.
 */
export function isLastFactorLocked(
  factor: IMfaFactor,
  factors: readonly IMfaFactor[],
  isRequired: boolean,
): boolean {
  if (!isRequired || factor.status !== "active") return false;
  return factors.filter((other) => other.status === "active").length <= 1;
}
