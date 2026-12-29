import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IAccessReachBadgeProps } from "../interfaces/IAccessReachBadgeProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Whom a team's assignment reaches: its direct members, or also those of its subteams.
 *
 * @param props Whether it reaches the subteams.
 * @returns The badge.
 */
export function AccessReachBadge({ isIncludingSubteams }: IAccessReachBadgeProps): JSX.Element {
  const t = useAccessText();
  return (
    <Badge tone={isIncludingSubteams ? "data" : "neutral"}>
      {t.fixed(isIncludingSubteams ? "grantsWithSubteams" : "grantsDirectOnly")}
    </Badge>
  );
}
