import { Page } from "@fundusstack/ui";
import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { AccessSection } from "../../../organization/access/AccessSection.tsx";
import type { ITeamProps } from "../interfaces/ITeamProps.ts";
import { TeamFormDialog } from "./TeamFormDialog.tsx";
import { TeamHeader } from "./TeamHeader.tsx";
import { TeamMembersSection } from "./TeamMembersSection.tsx";
import { TeamSubteamsSection } from "./TeamSubteamsSection.tsx";

/**
 * A team as read: the header with its changes, its subteams, its members,
 * its access and the dialogs that rename it and create a subteam.
 *
 * @param props The team.
 * @returns The page.
 */
export function TeamDetails({ team }: ITeamProps): JSX.Element {
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const canViewAccess = useHolds(PLATFORM_PERMISSIONS.viewAccess);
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
      {canViewAccess && (
        <AccessSection subject={{ type: "teams", id: resource.id }} subjectName={reference.name} />
      )}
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
