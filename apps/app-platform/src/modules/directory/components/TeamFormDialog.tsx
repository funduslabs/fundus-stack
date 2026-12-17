import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@fundusstack/ui";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import { TeamForm } from "./TeamForm.tsx";

/**
 * Creates a team (top-level or a subteam) and opens it, or renames a team
 * and changes its description.
 *
 * @param props The team to create or to rename, and whether the dialog is open.
 * @returns The dialog.
 */
export function TeamFormDialog(props: ITeamFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const returnFocus = useDialogReturnFocus();
  const createTitle =
    props.mode === "create" && props.parent !== undefined
      ? i18n.t("orgAccess.teams.createSubteamTitle", { name: props.parent.name })
      : i18n.t("orgAccess.teams.createTitle");
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>
            {props.mode === "edit"
              ? i18n.t("orgAccess.teams.editTitle", { name: props.team.name })
              : createTitle}
          </DialogTitle>
          <DialogDescription>{i18n.t("orgAccess.teams.formDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <TeamForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
