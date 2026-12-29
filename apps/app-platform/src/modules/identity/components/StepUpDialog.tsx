import { NeverRecord } from "@fundusstack/module-sdk";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IStepUpDialogProps } from "../interfaces/IStepUpDialogProps.ts";
import { StepUpForm } from "./StepUpForm.tsx";

/**
 * Asks for a new proof of identity before a sensitive change: a code of
 * any of the user's authenticator apps, or one of their recovery codes,
 * which confirms the session of the page for 10 minutes.
 *
 * @param props See {@link IStepUpDialogProps}.
 * @returns The dialog, which starts empty each time it opens.
 */
export function StepUpDialog({ open, onSettled }: IStepUpDialogProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  function handleOpenChange(isOpen: boolean): void {
    if (!isOpen) onSettled(false);
  }
  return (
    <NeverRecord>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent size="sm" closeLabel={i18n.t("common.close")}>
          <DialogHeader>
            <DialogTitle>{t.fixed("stepUpTitle")}</DialogTitle>
            <DialogDescription>{t.fixed("stepUpDescription")}</DialogDescription>
          </DialogHeader>
          <StepUpForm onSettled={onSettled} />
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
