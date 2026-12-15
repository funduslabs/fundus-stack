import { FundusError } from "@fundusstack/core";
import type { HostI18n } from "../i18n/createHostI18n.ts";

/**
 * What the screen says when a change failed: changed meanwhile (409, 412),
 * gone or not allowed (403, 404: the platform answers 404 without the
 * permission), too many requests (429), or that it did not work.
 */
export function errorTextOf(error: unknown, i18n: HostI18n): string {
  const status = error instanceof FundusError ? error.status : undefined;
  if (status === 409 || status === 412) return i18n.t("admin.errors.conflict");
  if (status === 403 || status === 404) return i18n.t("admin.errors.notAllowed");
  if (status === 429) return i18n.t("admin.errors.rateLimited");
  return i18n.t("admin.errors.failed");
}
