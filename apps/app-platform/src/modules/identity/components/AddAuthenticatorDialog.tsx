import { NeverRecord } from "@fundusstack/module-sdk";
import { Dialog, DialogContent, toast } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useAddAuthenticator } from "../hooks/useAddAuthenticator.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useRemoveMfaFactor } from "../hooks/useRemoveMfaFactor.ts";
import type { IAddAuthenticatorDialogProps } from "../interfaces/IAddAuthenticatorDialogProps.ts";
import { AddAuthenticatorSteps } from "./AddAuthenticatorSteps.tsx";

/**
 * Adds an authenticator app for the user: its name, a new proof of identity
 * where the platform wants one, then the QR code and the first code, then its recovery codes, shown once. Leaving before the
 * first code removes the app that is not confirmed.
 *
 * @param props See {@link IAddAuthenticatorDialogProps}.
 * @returns The dialog.
 */
export function AddAuthenticatorDialog({ open, onOpenChange }: IAddAuthenticatorDialogProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const remove = useRemoveMfaFactor();
  const adding = useAddAuthenticator();
  const { factor, codes } = adding;
  function handleClose(): void {
    // The app is on its way: closing now would leave it behind unconfirmed.
    if (adding.isAdding && !adding.request.isAsking) return;
    if (factor !== undefined && codes === undefined) remove.mutate({ id: factor.id });
    if (factor !== undefined && codes !== undefined)
      toast(t("addDone", { name: factor.name }), { variant: "success" });
    adding.reset();
    onOpenChange(false);
  }
  function handleOpenChange(isOpen: boolean): void {
    if (isOpen) onOpenChange(true);
    else handleClose();
  }
  return (
    <NeverRecord>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent closeLabel={i18n.t("common.close")}>
          <AddAuthenticatorSteps adding={adding} onDone={handleClose} />
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
