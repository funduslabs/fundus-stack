import { useTeamMembers } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import type { IAddMembersToTeamDialogProps } from "../interfaces/IAddMembersToTeamDialogProps.ts";
import { AddTeamMembersDialog } from "./AddTeamMembersDialog.tsx";

/**
 * Adds members to a team of a list, whose members are not read yet: those it has already are not offered.
 *
 * @param props The team and whether the dialog is open.
 * @returns The dialog.
 */
export function AddMembersToTeamDialog(props: IAddMembersToTeamDialogProps): JSX.Element {
  const members = useTeamMembers(props.team.id);
  return (
    <AddTeamMembersDialog {...props} members={members.data?.pages.flatMap((page) => page.items) ?? []} />
  );
}
