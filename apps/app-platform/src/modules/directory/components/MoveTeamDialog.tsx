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
import type { IMoveTeamDialogProps } from "../interfaces/IMoveTeamDialogProps.ts";
import { MoveTeamForm } from "./MoveTeamForm.tsx";

/**
 * Moves a team below another or to the top level: after a drop to the place it was dropped on, else to one to choose.
 *
 * @param props The team as read, its parent, where it was dropped, and whether the dialog is open.
 * @returns The dialog.
 */
export function MoveTeamDialog(props: IMoveTeamDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>{t("teamsMoveDialogTitle", { name: props.team.name })}</DialogTitle>
          <DialogDescription>{t.fixed("teamsMoveDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <MoveTeamForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
