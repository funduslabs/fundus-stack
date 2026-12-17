import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { AccessSection } from "./AccessSection.tsx";

/**
 * The roles and permissions given to a team, for its page in the directory
 * (`platform.view_access`; nothing without it).
 *
 * @param props The team the page has read.
 * @returns The section, or nothing.
 */
export function TeamAccessSection({
  team,
}: {
  readonly team: { readonly id: string; readonly name: string };
}): JSX.Element | null {
  const canView = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  if (!canView) return null;
  return <AccessSection subject={{ type: "teams", id: team.id }} subjectName={team.name} />;
}
