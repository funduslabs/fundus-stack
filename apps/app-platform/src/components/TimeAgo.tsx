import { Tooltip } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ITimeAgoProps } from "../interfaces/ITimeAgoProps.ts";
import { formatDateTime } from "../services/formatDateTime.ts";
import { formatTimeAgo } from "../services/formatTimeAgo.ts";

/**
 * How long ago something was, with the exact date and time in a tooltip and for screen readers.
 *
 * @param props The timestamp.
 * @returns The text.
 */
export function TimeAgo({ timestamp }: ITimeAgoProps): JSX.Element {
  const { language } = useHost().i18n;
  const exact = formatDateTime(language, timestamp);
  if (timestamp === null || timestamp === undefined) return <span className="text-fg-muted">{exact}</span>;
  return (
    <Tooltip content={exact}>
      <time dateTime={timestamp} className="whitespace-nowrap text-fg-muted">
        {formatTimeAgo(language, timestamp)}
        <span className="sr-only">{` (${exact})`}</span>
      </time>
    </Tooltip>
  );
}
