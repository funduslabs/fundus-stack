import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAccessReachBadgeProps } from "../interfaces/IAccessReachBadgeProps.ts";

/**
 * Whom a team's assignment reaches: its direct members, or also those of its subteams.
 *
 * @param props Whether it reaches the subteams.
 * @returns The badge.
 */
export function AccessReachBadge({ isIncludingSubteams }: IAccessReachBadgeProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Badge tone={isIncludingSubteams ? "data" : "neutral"}>
      {i18n.t(isIncludingSubteams ? "orgAccess.grants.withSubteams" : "orgAccess.grants.directOnly")}
    </Badge>
  );
}
