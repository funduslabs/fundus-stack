import { type JSX, useContext } from "react";
import { useCloseOnReadError } from "../../../hooks/useCloseOnReadError.ts";
import { useCurrentTeam } from "../hooks/useCurrentTeam.ts";
import type { ITeamRowDialogProps } from "../interfaces/ITeamRowDialogProps.ts";
import { PrincipalSelectionContext } from "../providers/PrincipalSelectionContext.ts";
import { AddMembersToTeamDialog } from "./AddMembersToTeamDialog.tsx";
import { DeleteTeamDialog } from "./DeleteTeamDialog.tsx";
import { MoveTeamDialog } from "./MoveTeamDialog.tsx";
import { TeamFormDialog } from "./TeamFormDialog.tsx";

/**
 * The dialog of the action chosen in the menu of a team, once the team's
 * current version is read: the list has no `ETag`.
 *
 * @param props The team, the action and whether its dialog is asked for.
 * @returns The dialog.
 */
export function TeamRowDialog(props: ITeamRowDialogProps): JSX.Element {
  const { team: listed, kind, target, open, onOpenChange } = props;
  const { team, parent, etag, isCurrent, error } = useCurrentTeam(listed);
  useCloseOnReadError(error, { open, onOpenChange });
  const selection = useContext(PrincipalSelectionContext);
  function handleDeleted(): void {
    if (selection?.selected?.id === listed.id) selection.close();
  }
  const state = { open: open && isCurrent, onOpenChange };
  if (kind === "add-members") return <AddMembersToTeamDialog team={team} {...state} />;
  if (kind === "create-subteam") return <TeamFormDialog mode="create" parent={team} {...state} />;
  if (kind === "move") return <MoveTeamDialog {...{ team, parent, etag, target }} {...state} />;
  if (kind === "delete") {
    const version = { id: team.id, etag };
    return <DeleteTeamDialog version={version} name={team.name} onDeleted={handleDeleted} {...state} />;
  }
  return <TeamFormDialog mode="edit" team={team} parent={parent} etag={etag} {...state} />;
}
