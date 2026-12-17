import { useHost } from "../../../hooks/useHost.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * Formats timestamps of the API as date and time in the page's language.
 *
 * @returns The function that formats a timestamp; a dash without one.
 */
export function useFormatTime(): (timestamp: string | null | undefined) => string {
  const t = useWebhooksText();
  const { language } = useHost().i18n;
  return (timestamp) => {
    if (timestamp === null || timestamp === undefined) return t("never");
    return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(
      new Date(timestamp),
    );
  };
}
