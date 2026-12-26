import { FundusError } from "@fundusstack/platform-sdk/core";
import { KNOWN_WRITE_ERROR_CODES } from "../constants/KNOWN_WRITE_ERROR_CODES.ts";
import type { IHostI18n } from "../interfaces/IHostI18n.ts";

/**
 * The refusal of a change in the page's language: a text of its own for
 * the API's error codes that a user can act on (no escalation, a missing
 * product that is not enabled, a change made meanwhile, …), else the API's `detail`.
 *
 * @param i18n The host's texts.
 * @param error The error of the change.
 * @returns The text.
 */
export function describeWriteError(i18n: IHostI18n, error: unknown): string {
  if (error instanceof FundusError) {
    const code = KNOWN_WRITE_ERROR_CODES.find((known) => known === error.code);
    if (code !== undefined) return i18n.t(`orgAccess.errors.${code}`);
    if (error.message !== "") return error.message;
  }
  return i18n.t("orgAccess.errors.failed");
}
