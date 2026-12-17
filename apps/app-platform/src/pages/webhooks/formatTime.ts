import type { HostI18n } from "../../services/createHostI18n.ts";

/** A timestamp of the API as date and time in the page's language; a dash without one. */
export function formatTime(i18n: HostI18n, timestamp: string | null | undefined): string {
  if (timestamp === null || timestamp === undefined) return i18n.t("webhooks.never");
  return new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(timestamp),
  );
}
