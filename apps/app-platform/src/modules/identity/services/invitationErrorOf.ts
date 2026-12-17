import type { IIdentityTextKey } from "../interfaces/IIdentityTextKey.ts";
import { hasStatus } from "./hasStatus.ts";

/**
 * The text of a failed acceptance of an invitation: too many attempts, an
 * invitation that is invalid, expired or used (without telling which), or
 * a platform that cannot be reached.
 *
 * @param failure What the request rejected with.
 * @returns The key of the text.
 */
export function invitationErrorOf(failure: unknown): IIdentityTextKey {
  if (hasStatus(failure, 429)) return "signInRateLimited";
  return hasStatus(failure, 422) ? "invitationInvalid" : "signInUnavailable";
}
