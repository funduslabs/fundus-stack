import { FundusError } from "@fundusstack/core";
import type { HostI18n } from "../i18n/createHostI18n.ts";

/** Error codes of the organisation API that have a text of their own. */
const KNOWN_CODES = [
  "permission_not_held",
  "product_not_enabled",
  "managed_externally",
  "built_in_role",
  "precondition_failed",
  "team_has_subteams",
  "team_cycle",
  "last_owner",
  "not_found",
  "forbidden",
  "permission_missing",
  "rate_limited",
  "unavailable",
] as const;

/**
 * The refusal of a change in the page's language: a text of its own for
 * the API's error codes that a user can act on (no escalation, a missing
 * product that is not enabled, a change made meanwhile, …), else the API's `detail`.
 */
export function describeWriteError(i18n: HostI18n, error: unknown): string {
  if (error instanceof FundusError) {
    const code = KNOWN_CODES.find((known) => known === error.code);
    if (code !== undefined) return i18n.t(`orgAccess.errors.${code}`);
    if (error.message !== "") return error.message;
  }
  return i18n.t("orgAccess.errors.failed");
}
