import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useTeamParent } from "../hooks/useTeamParent.ts";
import { useTeamResource } from "../hooks/useTeamResource.ts";
import type { IPrincipalDrawerActionsProps } from "../interfaces/IPrincipalDrawerActionsProps.ts";
import { TeamActions } from "./TeamActions.tsx";
import { TeamFormDialog } from "./TeamFormDialog.tsx";

/**
 * Editing and deleting a team in the drawer, for whom and when its page offers them too.
 *
 * @param props The id of the team and what happens once it is deleted.
 * @returns The buttons and the dialog that edits the team, or nothing.
 */
export function TeamDrawerActions({ id, onDeleted }: IPrincipalDrawerActionsProps): JSX.Element | null {
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const [isEditing, setIsEditing] = useState(false);
  const { data: team } = useTeamResource(id);
  const parent = useTeamParent(team?.resource);
  if (!canManage || team === undefined) return null;
  const { name = id, description = "", managedBy } = team.resource.attributes;
  function handleEdit(): void {
    setIsEditing(true);
  }
  return (
    <>
      <TeamActions team={team} canManage={canManage} onEdit={handleEdit} onDeleted={onDeleted} />
      <TeamFormDialog
        mode="edit"
        team={{ id, name, description, isManaged: managedBy != null }}
        parent={parent}
        etag={team.etag}
        open={isEditing}
        onOpenChange={setIsEditing}
      />
    </>
  );
}
