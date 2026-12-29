import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IApplicationStatusBadgeProps } from "../interfaces/IApplicationStatusBadgeProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Whether an application is active or blocked.
 *
 * @param props The status.
 * @returns The badge.
 */
export function ApplicationStatusBadge({ status }: IApplicationStatusBadgeProps): JSX.Element {
  const t = useRegistryText();
  return status === "blocked" ? (
    <Badge tone="danger" hasDot>
      {t.fixed("applicationsBlocked")}
    </Badge>
  ) : (
    <Badge tone="success" hasDot>
      {t.fixed("applicationsActive")}
    </Badge>
  );
}
