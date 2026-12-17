import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatTimestamp } from "../../../services/formatTimestamp.ts";
import type { IApplicationLastUseProps } from "../interfaces/IApplicationLastUseProps.ts";

/**
 * When an application was last used, with the time of day, or that it never was.
 *
 * @param props The time of the last use.
 * @returns The cell's content.
 */
export function ApplicationLastUse({ lastUsedAt }: IApplicationLastUseProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <span className="text-fg-muted">
      {lastUsedAt == null ? i18n.t("applications.never") : formatTimestamp(i18n.language, lastUsedAt, true)}
    </span>
  );
}
