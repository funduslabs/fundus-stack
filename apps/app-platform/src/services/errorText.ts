import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IHostI18n } from "../interfaces/IHostI18n.ts";

/**
 * A user-facing text for an error of the platform API, in the page's
 * language: the host's text for the error's code (`errors.<code>`, e.g.
 * `errors.last_owner`), else a general one.
 *
 * @param i18n The host's texts.
 * @param error The error.
 * @returns The text.
 */
export function errorText(i18n: IHostI18n, error: unknown): string {
  const fallback = i18n.t("errors.failed");
  if (!(error instanceof FundusError)) return fallback;
  return i18n.t(`errors.${error.code}`, { defaultValue: fallback });
}
