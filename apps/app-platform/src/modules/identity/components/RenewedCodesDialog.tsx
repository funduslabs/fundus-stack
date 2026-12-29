import { NeverRecord } from "@fundusstack/module-sdk";
import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRenewedCodesDialogProps } from "../interfaces/IRenewedCodesDialogProps.ts";
import { RecoveryCodesStep } from "./RecoveryCodesStep.tsx";

/**
 * The new recovery codes of an authenticator app, shown once.
 *
 * @param props See {@link IRenewedCodesDialogProps}.
 * @returns The dialog.
 */
export function RenewedCodesDialog({ codes, onClose }: IRenewedCodesDialogProps): JSX.Element {
  const { i18n } = useHost();
  function handleOpenChange(isOpen: boolean): void {
    if (!isOpen) onClose();
  }
  function handleDone(): void {
    onClose();
  }
  return (
    <NeverRecord>
      <Dialog open={codes !== undefined} onOpenChange={handleOpenChange}>
        <DialogContent closeLabel={i18n.t("common.close")}>
          {codes !== undefined && <RecoveryCodesStep codes={codes} onDone={handleDone} />}
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
