import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderDialogProps } from "../interfaces/IIdentityProviderDialogProps.ts";
import { IdentityProviderForm } from "./IdentityProviderForm.tsx";

/**
 * Adds an identity provider, or changes one. The form starts afresh each
 * time the dialog opens, so a typed secret never outlives it.
 *
 * @param props Whether it is open, the provider to change, what gets the saved one.
 * @returns The dialog.
 */
export function IdentityProviderDialog(props: IIdentityProviderDialogProps): JSX.Element {
  const t = useIdentityProvidersText();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        closeLabel={t("formCancel")}
        onCloseAutoFocus={(event) => {
          const target = props.returnFocusTo?.current;
          if (target === null || target === undefined || !target.isConnected) return;
          event.preventDefault();
          target.focus();
        }}
      >
        {props.open && (
          <IdentityProviderForm
            provider={props.provider}
            onSaved={props.onSaved}
            onCancel={() => props.onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
