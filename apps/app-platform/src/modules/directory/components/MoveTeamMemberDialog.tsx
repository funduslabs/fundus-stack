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
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IMoveTeamMemberDialogProps } from "../interfaces/IMoveTeamMemberDialogProps.ts";
import { MoveTeamMemberForm } from "./MoveTeamMemberForm.tsx";

/**
 * Moves a member to another team: after a drop to the one they were dropped on, else to one to choose.
 *
 * @param props The member, their team, where they were dropped, and whether the dialog is open.
 * @returns The dialog.
 */
export function MoveTeamMemberDialog(props: IMoveTeamMemberDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>{t("teamsMoveDialogTitle", { name: props.move.name })}</DialogTitle>
          <DialogDescription>{t("membersMoveDescription", { team: props.move.team.name })}</DialogDescription>
        </DialogHeader>
        {props.open && <MoveTeamMemberForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
