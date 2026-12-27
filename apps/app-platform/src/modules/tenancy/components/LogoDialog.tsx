import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useShownLogo } from "../hooks/useShownLogo.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { ILogoDialogProps } from "../interfaces/ILogoDialogProps.ts";
import { LogoFileStep } from "./LogoFileStep.tsx";
import { LogoSaveStep } from "./LogoSaveStep.tsx";

/**
 * Takes a file as the new logo, then shows it as it would be and saves it.
 * With a file already chosen it starts there.
 *
 * @param props The chosen file, and what takes one and closes the dialog.
 * @returns The dialog.
 */
export function LogoDialog({ isOpen, chosen, onFile, onClose }: ILogoDialogProps): JSX.Element {
  const t = useTenancyText();
  const shown = useShownLogo(isOpen, chosen);
  return (
    <Dialog open={isOpen} onOpenChange={(isNext) => !isNext && onClose()}>
      <DialogContent closeLabel={t("logoCancel")}>
        {shown?.url === undefined ? (
          <LogoFileStep chosen={shown} onFile={onFile} />
        ) : (
          <LogoSaveStep url={shown.url} isFromSvg={shown.isFromSvg} onSaved={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}
