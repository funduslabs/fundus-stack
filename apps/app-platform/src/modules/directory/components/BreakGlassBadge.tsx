import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Marks a break-glass account in the list of users.
 *
 * @returns The badge.
 */
export function BreakGlassBadge(): JSX.Element {
  const t = useDirectoryText();
  return <Badge tone="warning">{t.fixed("usersBreakGlass")}</Badge>;
}
