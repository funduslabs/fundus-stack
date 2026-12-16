import { FundusError } from "@fundusstack/core";
import type { HostI18n } from "../i18n/createHostI18n.ts";

/**
 * A user-facing text for an error of the platform API, in the page's
 * language: the host's text for the error's code (`errors.<code>`, e.g.
 * `errors.last_owner`), else a general one.
 */
export function errorText(i18n: HostI18n, error: unknown): string {
  const fallback = i18n.t("errors.failed");
  if (!(error instanceof FundusError)) return fallback;
  return i18n.t(`errors.${error.code}`, { defaultValue: fallback });
}

/** The codes of a resource that is not there for this principal: unknown, or one it may not see. */
const HIDDEN_CODES: ReadonlySet<string> = new Set(["not_found", "forbidden", "permission_missing"]);

/** Whether the platform answered that there is nothing to show this principal (`404`, or `403`). */
export function isHidden(error: unknown): boolean {
  return error instanceof FundusError && HIDDEN_CODES.has(error.code);
}
