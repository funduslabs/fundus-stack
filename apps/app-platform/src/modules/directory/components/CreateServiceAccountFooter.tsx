import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICreateServiceAccountFooterProps } from "../interfaces/ICreateServiceAccountFooterProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Cancels, or creates the service account once it has a name and an owner.
 *
 * @param props The form and how to close the dialog.
 * @returns The footer of the dialog.
 */
export function CreateServiceAccountFooter({
  form,
  onCancel,
}: ICreateServiceAccountFooterProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { draft, create } = form;
  return (
    <DialogFooter>
      <Button type="button" variant="ghost" onClick={onCancel}>
        {i18n.fixed("common.cancel")}
      </Button>
      <Button
        type="submit"
        variant="primary"
        disabled={draft.name.trim() === "" || draft.ownerId === null || create.isPending}
      >
        {t.fixed("serviceAccountsFormSubmit")}
      </Button>
    </DialogFooter>
  );
}
