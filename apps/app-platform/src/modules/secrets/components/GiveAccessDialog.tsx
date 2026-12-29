import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IGiveAccessDialogProps } from "../interfaces/IGiveAccessDialogProps.ts";
import { FormDialog } from "./FormDialog.tsx";
import { GiveAccessForm } from "./GiveAccessForm.tsx";

/**
 * Gives a right on a folder to users, teams and service accounts.
 *
 * @param props The folder, its rights and whether the dialog is shown.
 * @returns The dialog.
 */
export function GiveAccessDialog(props: IGiveAccessDialogProps): JSX.Element {
  const t = useSecretsText();
  return (
    <FormDialog
      size="lg"
      isShown={props.isShown}
      onOpenChange={props.onOpenChange}
      title={t("accessGiveTitle", { path: props.folder.attributes.path ?? "/" })}
      description={t.fixed("accessGiveDescription")}
    >
      <GiveAccessForm {...props} />
    </FormDialog>
  );
}
