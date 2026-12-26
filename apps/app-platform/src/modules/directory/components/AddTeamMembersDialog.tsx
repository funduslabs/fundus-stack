import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { AddTeamMembersForm } from "./AddTeamMembersForm.tsx";
import type { IAddTeamMembersDialogProps } from "../interfaces/IAddTeamMembersDialogProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Adds users and service accounts of the organization to a team.
 *
 * @param props The team, its members and whether the dialog is open.
 * @returns The dialog.
 */
export function AddTeamMembersDialog({
  team,
  members,
  open,
  onOpenChange,
}: IAddTeamMembersDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const returnFocus = useDialogReturnFocus();
  function handleDone(): void {
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent {...returnFocus} size="lg" closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>{t("membersAddTitle", { name: team.name })}</DialogTitle>
          <DialogDescription>{t("membersAddDescription")}</DialogDescription>
        </DialogHeader>
        {open && <AddTeamMembersForm team={team} members={members} onDone={handleDone} />}
      </DialogContent>
    </Dialog>
  );
}
