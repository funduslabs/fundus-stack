import { Badge, Tooltip } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Says that a directory maintains a team, and explains it in a tooltip.
 *
 * @returns The badge.
 */
export function SyncedBadge(): JSX.Element {
  const t = useDirectoryText();
  return (
    <Tooltip content={t.fixed("teamsManagedHint")}>
      <span className="relative z-1 flex w-fit shrink-0">
        <Badge tone="external">{t.fixed("teamsManaged")}</Badge>
      </span>
    </Tooltip>
  );
}
