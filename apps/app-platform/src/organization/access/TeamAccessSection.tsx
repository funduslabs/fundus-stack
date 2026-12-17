import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../hooks/useHolds.ts";
import { useOrganizationResource } from "../../hooks/useOrganizationResource.ts";
import { AccessSection } from "./AccessSection.tsx";

/**
 * The roles and permissions given to the team of the address, for its page
 * in the directory (`platform.view_access`; nothing without it). It reads
 * the team's name from the query the page made.
 *
 * @returns The section, or nothing.
 */
export function TeamAccessSection(): JSX.Element | null {
  const { teamId = "" } = useParams({ strict: false });
  const canView = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  const team = useOrganizationResource<{ readonly name?: string }>(`/teams/${encodeURIComponent(teamId)}`);
  if (!canView || team.data === undefined) return null;
  const { resource } = team.data;
  return (
    <AccessSection
      subject={{ type: "teams", id: resource.id }}
      subjectName={resource.attributes.name ?? resource.id}
    />
  );
}
