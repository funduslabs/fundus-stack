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
import { AssignToForm } from "./AssignToForm.tsx";
import type { IAssignToDialogProps } from "../interfaces/IAssignToDialogProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Gives a role or permission to users, teams and service accounts chosen
 * in the picker, one request per principal. The first refusal of the API
 * stops it and is shown; principals given it before stay as they are.
 *
 * @param props The kind, the role or permission, who holds it and whether the dialog is open.
 * @returns The dialog.
 */
export function AssignToDialog(props: IAssignToDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} size="lg" closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>{t("assigneesAssignTitle", { name: props.target.name })}</DialogTitle>
          <DialogDescription>{t.fixed("grantsAssignDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <AssignToForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
