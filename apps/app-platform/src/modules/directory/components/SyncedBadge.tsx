import { Badge, Tooltip } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ISyncedBadgeProps } from "../interfaces/ISyncedBadgeProps.ts";

/**
 * Says that a directory maintains a team or user, and explains it in a tooltip.
 *
 * @param props What is maintained.
 * @returns The badge.
 */
export function SyncedBadge({ type }: ISyncedBadgeProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <Tooltip content={t.fixed(type === "teams" ? "teamsManagedHint" : "membersManagedHint")}>
      <span className="relative z-1 flex w-fit shrink-0">
        <Badge tone="info">{t.fixed("teamsManaged")}</Badge>
      </span>
    </Tooltip>
  );
}
