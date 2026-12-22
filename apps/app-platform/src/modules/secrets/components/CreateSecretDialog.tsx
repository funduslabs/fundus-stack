import { DialogBody, type ISecretDraft, SecretCreateForm, toast } from "@fundusstack/ui";
import type { JSX } from "react";
import { useCreateSecret } from "../hooks/useCreateSecret.ts";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderDialogProps } from "../interfaces/IFolderDialogProps.ts";
import { FormDialog } from "./FormDialog.tsx";

/**
 * Creates a secret in the open folder.
 *
 * @param props The folder, and whether the dialog is shown.
 * @returns The dialog.
 */
export function CreateSecretDialog({ open, isShown, onOpenChange }: IFolderDialogProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const { mutate, reset, isPending, error } = useCreateSecret();
  function handleOpenChange(next: boolean): void {
    if (isPending) return;
    reset();
    onOpenChange(next);
  }
  function handleCancel(): void {
    handleOpenChange(false);
  }
  function handleSubmit({ name, value }: ISecretDraft): void {
    const handleSuccess = (): void => {
      toast(t("createSecretDone", { name }), { variant: "success" });
      reset();
      onOpenChange(false);
    };
    mutate({ folderId: open.folder?.id ?? "", name, value }, { onSuccess: handleSuccess });
  }
  return (
    <FormDialog
      isShown={isShown}
      onOpenChange={handleOpenChange}
      title={t("createSecret")}
      description={t("createSecretDescription")}
    >
      <DialogBody className="pb-6">
        <SecretCreateForm
          path={open.path}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isPending}
          {...(error !== null && { error: describe(error) })}
        />
      </DialogBody>
    </FormDialog>
  );
}
