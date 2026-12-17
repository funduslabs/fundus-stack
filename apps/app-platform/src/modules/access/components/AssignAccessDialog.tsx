import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@fundusstack/ui";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { AssignAccessForm } from "./AssignAccessForm.tsx";
import type { IAssignAccessDialogProps } from "../interfaces/IAssignAccessDialogProps.ts";

/**
 * Gives roles or permissions to a user, team or service account. Teams
 * choose whether the assignment also reaches the members of their
 * subteams. The API refuses what the user does not hold (no escalation)
 * and products that are not enabled; the dialog shows its refusal.
 *
 * @param props The subject, the kind, what it holds and whether the dialog is open.
 * @returns The dialog.
 */
export function AssignAccessDialog(props: IAssignAccessDialogProps): JSX.Element {
  const { i18n } = useHost();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} size="lg" closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>
            {i18n.t(`orgAccess.grants.assign.${props.kind}Title`, { name: props.subjectName })}
          </DialogTitle>
          <DialogDescription>{i18n.t("orgAccess.grants.assign.description")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so each opening starts with an empty choice. */}
        {props.open && <AssignAccessForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
