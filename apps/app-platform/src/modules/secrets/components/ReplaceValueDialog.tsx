import { DialogBody, SecretReplaceForm, toast } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useReplaceValue } from "../hooks/useReplaceValue.ts";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretDialogProps } from "../interfaces/ISecretDialogProps.ts";
import { FormDialog } from "./FormDialog.tsx";

/**
 * Replaces the value of a secret; the old one is neither shown nor kept.
 *
 * @param props The secret, and whether the dialog is shown.
 * @returns The dialog.
 */
export function ReplaceValueDialog({ detail, isShown, onOpenChange }: ISecretDialogProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const { mutate, reset, isPending, error } = useReplaceValue(detail);
  const { name } = detail;
  function handleOpenChange(next: boolean): void {
    if (isPending) return;
    reset();
    onOpenChange(next);
  }
  function handleCancel(): void {
    handleOpenChange(false);
  }
  function handleSubmit(value: string): void {
    const handleSuccess = (): void => {
      toast(t("replaceDone", { name }), { variant: "success" });
      reset();
      onOpenChange(false);
    };
    mutate(value, { onSuccess: handleSuccess });
  }
  return (
    <FormDialog
      isShown={isShown}
      onOpenChange={handleOpenChange}
      title={t("replaceTitle", { name })}
      description={t.fixed("replaceDescription")}
    >
      <DialogBody className="pb-6">
        <SecretReplaceForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isPending}
          {...(error !== null && { error: describe(error) })}
        />
      </DialogBody>
    </FormDialog>
  );
}
