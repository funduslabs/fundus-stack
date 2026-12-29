import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { CreateServiceAccountFooter } from "./CreateServiceAccountFooter.tsx";
import type { ICreateServiceAccountDialogProps } from "../interfaces/ICreateServiceAccountDialogProps.ts";
import { ServiceAccountFields } from "./ServiceAccountFields.tsx";
import { useServiceAccountForm } from "../hooks/useServiceAccountForm.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Creates a service account: name, description, owner (the signed-in user
 * unless another is picked) and an optional expiry. Opens the new account.
 *
 * @param props Whether it is open, and what happens when it opens or closes.
 * @returns The dialog.
 */
export function CreateServiceAccountDialog({
  open,
  onOpenChange,
  onCloseAutoFocus,
}: ICreateServiceAccountDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const form = useServiceAccountForm(open, () => onOpenChange(false));
  function handleOpenChange(next: boolean): void {
    if (!next) form.create.reset();
    onOpenChange(next);
  }
  function handleCancel(): void {
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent closeLabel={i18n.t("common.close")} onCloseAutoFocus={onCloseAutoFocus}>
        <form className="contents" onSubmit={form.handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t.fixed("serviceAccountsCreate")}</DialogTitle>
            <DialogDescription>{t.fixed("serviceAccountsFormIntro")}</DialogDescription>
          </DialogHeader>
          <ServiceAccountFields form={form} />
          <CreateServiceAccountFooter form={form} onCancel={handleCancel} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
