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
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import { TeamForm } from "./TeamForm.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Creates a team (top-level or a subteam) and opens it, or renames a team
 * and changes its description.
 *
 * @param props The team to create or to rename, and whether the dialog is open.
 * @returns The dialog.
 */
export function TeamFormDialog(props: ITeamFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const returnFocus = useDialogReturnFocus();
  const createTitle =
    props.mode === "create" && props.parent !== undefined
      ? t("teamsCreateSubteamTitle", { name: props.parent.name })
      : t("teamsCreateTitle");
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>
            {props.mode === "edit" ? t("teamsEditTitle", { name: props.team.name }) : createTitle}
          </DialogTitle>
          <DialogDescription>{t("teamsFormDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <TeamForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
