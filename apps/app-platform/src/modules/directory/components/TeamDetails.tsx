import { Page } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import type { ITeamDetailsProps } from "../interfaces/ITeamDetailsProps.ts";
import { TeamFormDialog } from "./TeamFormDialog.tsx";
import { TeamHeader } from "./TeamHeader.tsx";
import { TeamMembersSection } from "./TeamMembersSection.tsx";
import { TeamSubteamsSection } from "./TeamSubteamsSection.tsx";

/**
 * A team as read: the header with its changes, its subteams, its members,
 * its access and the dialogs that rename it and create a subteam.
 *
 * @param props The team and its access.
 * @returns The page.
 */
export function TeamDetails({ team, getAccessSection }: ITeamDetailsProps): JSX.Element {
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreatingSubteam, setIsCreatingSubteam] = useState(false);
  const { resource, etag } = team;
  const reference = { id: resource.id, name: resource.attributes.name ?? resource.id };
  const description = resource.attributes.description ?? "";
  function handleEdit(): void {
    setIsEditing(true);
  }
  function handleCreateSubteam(): void {
    setIsCreatingSubteam(true);
  }
  return (
    <Page>
      <TeamHeader team={team} canManage={canManage} onEdit={handleEdit} />
      <TeamSubteamsSection team={reference} canManage={canManage} onCreateSubteam={handleCreateSubteam} />
      <TeamMembersSection team={reference} canManage={canManage} />
      {getAccessSection(reference)}
      <TeamFormDialog
        mode="edit"
        team={{ ...reference, description }}
        etag={etag}
        open={isEditing}
        onOpenChange={setIsEditing}
      />
      <TeamFormDialog
        mode="create"
        parent={reference}
        open={isCreatingSubteam}
        onOpenChange={setIsCreatingSubteam}
      />
    </Page>
  );
}
