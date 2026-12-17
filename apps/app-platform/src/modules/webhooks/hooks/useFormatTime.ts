import { useHost } from "../../../hooks/useHost.ts";

/**
 * Formats timestamps of the API as date and time in the page's language.
 *
 * @returns The function that formats a timestamp; a dash without one.
 */
export function useFormatTime(): (timestamp: string | null | undefined) => string {
  const { i18n } = useHost();
  return (timestamp) => {
    if (timestamp === null || timestamp === undefined) return i18n.t("webhooks.never");
    return new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium", timeStyle: "short" }).format(
      new Date(timestamp),
    );
  };
}
