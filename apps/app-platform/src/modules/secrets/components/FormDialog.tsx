import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFormDialogProps } from "../interfaces/IFormDialogProps.ts";

/**
 * A dialog with a form, which gives focus back to the button that opened it.
 *
 * @param props The texts, the form and whether the dialog is shown.
 * @returns The dialog.
 */
export function FormDialog(props: IFormDialogProps): JSX.Element {
  const t = useSecretsText();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.isShown} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} size={props.size ?? "md"} closeLabel={t("close")}>
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
          <DialogDescription>{props.description}</DialogDescription>
        </DialogHeader>
        {props.children}
      </DialogContent>
    </Dialog>
  );
}
