import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IHostI18n } from "../interfaces/IHostI18n.ts";

/**
 * What the screen says when a change failed: changed meanwhile (409, 412),
 * gone or not allowed (403, 404), too many requests (429), or that it did not work.
 *
 * @param error The error of the change.
 * @param i18n The host's texts.
 * @returns The text.
 */
export function errorTextOf(error: unknown, i18n: IHostI18n): string {
  const status = error instanceof FundusError ? error.status : undefined;
  if (status === 409 || status === 412) return i18n.t("admin.errors.conflict");
  if (status === 403 || status === 404) return i18n.t("admin.errors.notAllowed");
  if (status === 429) return i18n.t("admin.errors.rateLimited");
  return i18n.t("admin.errors.failed");
}
