import { DialogBody, SecretCreateForm } from "@fundusstack/module-sdk/components";
import { useUsageFlow } from "@fundusstack/module-sdk";
import type { JSX } from "react";
import { useNewSecretForm } from "../hooks/useNewSecretForm.ts";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ICreateSecretDialogProps } from "../interfaces/ICreateSecretDialogProps.ts";
import { FormDialog } from "./FormDialog.tsx";
import { SecretFolderField } from "./SecretFolderField.tsx";

/**
 * Creates a secret in the open folder or, opened by the command menu, in one the user chooses.
 *
 * @param props The folder, and whether the dialog is shown.
 * @returns The dialog.
 */
export function CreateSecretDialog(props: ICreateSecretDialogProps): JSX.Element {
  const { open, isShown, isChoosingFolder, onOpenChange } = props;
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  function handleDone(): void {
    onOpenChange(false);
  }
  const flow = useUsageFlow({ flow: "create_secret", isOpen: isShown });
  const form = useNewSecretForm(open, handleDone, flow);
  function handleClose(): void {
    if (form.isPending) return;
    form.reset();
    onOpenChange(false);
  }
  return (
    <FormDialog
      isShown={isShown}
      onOpenChange={handleClose}
      title={t.fixed("createSecret")}
      description={t.fixed("createSecretDescription")}
    >
      <DialogBody className="flex flex-col gap-4 pb-6">
        {isChoosingFolder && (
          <SecretFolderField paths={form.paths} value={form.path} onChange={form.setPath} />
        )}
        <SecretCreateForm
          {...(!isChoosingFolder && { path: form.path })}
          onSubmit={form.submit}
          onRefused={flow.fail}
          onCancel={handleClose}
          isSubmitting={form.isPending}
          {...(form.error !== null && { error: describe(form.error) })}
        />
      </DialogBody>
    </FormDialog>
  );
}
