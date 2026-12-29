import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ICreateSourceDialogProps } from "../interfaces/ICreateSourceDialogProps.ts";
import { CreateSourceForm } from "./CreateSourceForm.tsx";
import { FormDialog } from "./FormDialog.tsx";

/**
 * The dialog that registers a secret source.
 *
 * @param props Whether it is shown.
 * @returns The dialog.
 */
export function CreateSourceDialog({ isShown, onOpenChange }: ICreateSourceDialogProps): JSX.Element {
  const t = useSecretsText();
  function handleDone(): void {
    onOpenChange(false);
  }
  return (
    <FormDialog
      size="lg"
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t.fixed("sourceCreate")}
      description={t.fixed("sourceCreateDescription")}
    >
      <CreateSourceForm onDone={handleDone} />
    </FormDialog>
  );
}
