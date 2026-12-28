import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useTeamResource } from "../hooks/useTeamResource.ts";
import type { IPrincipalDrawerContentProps } from "../interfaces/IPrincipalDrawerContentProps.ts";
import { SyncedBadge } from "./SyncedBadge.tsx";
import { TeamMembersSection } from "./TeamMembersSection.tsx";

/**
 * A team in the drawer: its description, its members and the roles and permissions given to it. Its subteams are in
 * the list beside the drawer.
 *
 * @param props The id of the team and its access.
 * @returns The sections, or their loading or read error.
 */
export function TeamDrawerContent({ id, getAccessSection }: IPrincipalDrawerContentProps): JSX.Element {
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const team = useTeamResource(id);
  // Not once it was read, so a deleted team does not turn into an error while the drawer closes.
  if (team.isError && team.data === undefined)
    return <InlineReadError error={team.error} onRetry={() => void team.refetch()} />;
  if (team.data === undefined) return <Skeleton className="h-56 w-full" />;
  const { name = id, description, managedBy } = team.data.resource.attributes;
  const reference = { id, name };
  return (
    <div className="flex flex-col gap-6">
      {managedBy != null && <SyncedBadge type="teams" />}
      {description && <p className="text-base text-fg-muted">{description}</p>}
      <div>
        <TeamMembersSection team={reference} canManage={canManage} />
        {getAccessSection(reference)}
      </div>
    </div>
  );
}
