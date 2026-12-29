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
import { AssignAccessForm } from "./AssignAccessForm.tsx";
import type { IAssignAccessDialogProps } from "../interfaces/IAssignAccessDialogProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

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
  const t = useAccessText();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} size="xl" closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>
            {t(ACCESS_KIND_TEXTS[props.kind].assignTitle, { name: props.subjectName })}
          </DialogTitle>
          <DialogDescription>{t.fixed("grantsAssignDescription")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so each opening starts with an empty choice. */}
        {props.open && <AssignAccessForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
