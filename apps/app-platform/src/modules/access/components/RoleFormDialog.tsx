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
import type { IRoleFormDialogProps } from "../interfaces/IRoleFormDialogProps.ts";
import { RoleForm } from "./RoleForm.tsx";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Creates a custom role with its permissions and opens it, or renames a
 * custom role and changes its description. The API refuses permissions
 * the user does not hold (no escalation); the dialog shows it.
 *
 * @param props The role to create or to rename, and whether the dialog is open.
 * @returns The dialog.
 */
export function RoleFormDialog(props: IRoleFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const returnFocus = useDialogReturnFocus();
  const title =
    props.mode === "edit" ? t("rolesEditTitle", { name: props.role.name }) : t.fixed("rolesCreateTitle");
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        {...returnFocus}
        size={props.mode === "create" ? "xl" : "md"}
        closeLabel={i18n.t("orgAccess.close")}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{t.fixed("rolesFormDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <RoleForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}
