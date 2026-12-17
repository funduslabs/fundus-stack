import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IApplicationStatusBadgeProps } from "../interfaces/IApplicationStatusBadgeProps.ts";

/**
 * Whether an application is active or blocked.
 *
 * @param props The status.
 * @returns The badge.
 */
export function ApplicationStatusBadge({ status }: IApplicationStatusBadgeProps): JSX.Element {
  const { i18n } = useHost();
  return status === "blocked" ? (
    <Badge tone="danger" hasDot>
      {i18n.t("applications.blocked")}
    </Badge>
  ) : (
    <Badge tone="success" hasDot>
      {i18n.t("applications.active")}
    </Badge>
  );
}
