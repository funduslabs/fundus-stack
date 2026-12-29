import { NeverRecord } from "@fundusstack/module-sdk";
import { Dialog, DialogContent, toast } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useRemoveMfaFactor } from "../hooks/useRemoveMfaFactor.ts";
import type { IAddAuthenticatorDialogProps } from "../interfaces/IAddAuthenticatorDialogProps.ts";
import type { INewMfaFactor } from "../interfaces/INewMfaFactor.ts";
import { AddNameStep } from "./AddNameStep.tsx";
import { AddScanStep } from "./AddScanStep.tsx";
import { RecoveryCodesStep } from "./RecoveryCodesStep.tsx";

/**
 * Adds an authenticator app for the user: its name, then the QR code and
 * the first code, then its recovery codes, shown once. Leaving before the
 * first code removes the app that is not confirmed.
 *
 * @param props See {@link IAddAuthenticatorDialogProps}.
 * @returns The dialog.
 */
export function AddAuthenticatorDialog({ open, onOpenChange }: IAddAuthenticatorDialogProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const remove = useRemoveMfaFactor();
  const [factor, setFactor] = useState<INewMfaFactor | undefined>(undefined);
  const [codes, setCodes] = useState<readonly string[] | undefined>(undefined);
  function handleAdded(added: INewMfaFactor): void {
    setFactor(added);
  }
  function handleConfirmed(recoveryCodes: readonly string[]): void {
    setCodes(recoveryCodes);
  }
  function handleClose(): void {
    if (factor !== undefined && codes === undefined) remove.mutate({ id: factor.id });
    if (factor !== undefined && codes !== undefined)
      toast(t("addDone", { name: factor.name }), { variant: "success" });
    setFactor(undefined);
    setCodes(undefined);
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
          {factor === undefined && <AddNameStep onAdded={handleAdded} />}
          {factor !== undefined && codes === undefined && (
            <AddScanStep factor={factor} onConfirmed={handleConfirmed} />
          )}
          {codes !== undefined && <RecoveryCodesStep codes={codes} onDone={handleClose} />}
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
