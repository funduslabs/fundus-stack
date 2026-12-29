import { Alert, Button, DialogBody, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useCreateFolderForm } from "../hooks/useCreateFolderForm.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ICreateFolderFormProps } from "../interfaces/ICreateFolderFormProps.ts";
import { FolderNameField } from "./FolderNameField.tsx";
import { FolderStoreField } from "./FolderStoreField.tsx";
import { SourceFields } from "./SourceFields.tsx";

/**
 * The name of a new folder and, for whoever manages the secrets of the
 * organization, whether a secret source backs it and from which path on.
 *
 * @param props The folder the new one is created in, and what closes the dialog.
 * @returns The form.
 */
export function CreateFolderForm(props: ICreateFolderFormProps): JSX.Element {
  const t = useSecretsText();
  const canUseSources = useHolds(PLATFORM_PERMISSIONS.manageSecrets);
  const form = useCreateFolderForm(props);
  return (
    <form noValidate className="contents" onSubmit={form.handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        {form.failure !== undefined && (
          <Alert tone="danger" role="alert">
            {form.failure}
          </Alert>
        )}
        <FolderNameField form={form} />
        {canUseSources && <FolderStoreField form={form} />}
        {form.draft.isFromSource && <SourceFields form={form} />}
      </DialogBody>
      <DialogFooter>
        <Button type="button" disabled={form.isPending} onClick={props.onDone}>
          {t.fixed("cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={form.isPending}>
          {t.fixed("createFolderSubmit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
