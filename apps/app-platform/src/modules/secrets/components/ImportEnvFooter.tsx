import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IImportEnvFormProps } from "../interfaces/IImportEnvFormProps.ts";

/**
 * Cancel, and starting the import.
 *
 * @param props The import and what closes the dialog.
 * @returns The footer.
 */
export function ImportEnvFooter({ envImport, onCancel }: IImportEnvFormProps): JSX.Element {
  const t = useSecretsText();
  return (
    <DialogFooter>
      <Button type="button" disabled={envImport.isPending} onClick={onCancel}>
        {t.fixed("cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={envImport.isPending}>
        {t.fixed("importSubmit")}
      </Button>
    </DialogFooter>
  );
}
