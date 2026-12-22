import { useHost } from "../../../hooks/useHost.ts";

/**
 * Formats timestamps as date and time in the page's language.
 *
 * @returns The function that formats a timestamp of the API or of the browser; a dash without one.
 */
export function useFormatTime(): (timestamp: string | number | null | undefined) => string {
  const { language } = useHost().i18n;
  return (timestamp) => {
    if (timestamp === null || timestamp === undefined) return "–";
    return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(
      new Date(timestamp),
    );
  };
}
