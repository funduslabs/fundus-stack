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

/** Whether the platform answered that the resource is not there for this principal (a denial is a 404, G-0012). */
export function isHidden(error: unknown): boolean {
  return error instanceof FundusError && (error.code === "not_found" || error.code === "forbidden");
}
