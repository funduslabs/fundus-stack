import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { STATUS_LABEL } from "../constants/STATUS_LABEL.ts";
import { STATUS_TONE } from "../constants/STATUS_TONE.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerStatusBadgeProps } from "../interfaces/IServerStatusBadgeProps.ts";

/**
 * The status of an MCP server of the example console, as a badge with a dot.
 *
 * @param props See {@link IServerStatusBadgeProps}.
 * @returns The badge.
 */
export function ServerStatusBadge({ status, className }: IServerStatusBadgeProps): JSX.Element {
  const t = useConsoleText();
  return (
    <Badge tone={STATUS_TONE[status]} hasDot className={className}>
      {t(STATUS_LABEL[status])}
    </Badge>
  );
}
