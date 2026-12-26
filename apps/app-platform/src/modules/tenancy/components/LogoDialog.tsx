import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Text,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useSaveOrganizationLogo } from "../hooks/useSaveOrganizationLogo.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { ILogoDialogProps } from "../interfaces/ILogoDialogProps.ts";
import { logoRefusalText } from "../services/logoRefusalText.ts";
import { LogoPreview } from "./LogoPreview.tsx";
import { LogoProblem } from "./LogoProblem.tsx";

/**
 * Shows a chosen file as the logo it would be, on both backgrounds, and saves
 * it. Why the platform refuses it stays in the dialog.
 *
 * @param props The chosen file and what closes the dialog.
 * @returns The dialog, open while there is an image.
 */
export function LogoDialog({ chosen, onClose }: ILogoDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useTenancyText();
  const save = useSaveOrganizationLogo();
  function handleClose(): void {
    save.reset();
    onClose();
  }
  function handleSave(): void {
    const [, base64 = ""] = chosen?.url?.split(",") ?? [];
    save.mutate(base64, { onSuccess: handleClose });
  }
  return (
    <Dialog open={chosen?.url !== undefined} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent closeLabel={t("logoCancel")}>
        <DialogHeader>
          <DialogTitle>{t("logoPreviewTitle")}</DialogTitle>
          <DialogDescription>{t("logoPreviewDescription")}</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <LogoPreview file={chosen?.url} />
          {chosen?.isFromSvg === true && <Text tone="muted">{t("logoFromSvg")}</Text>}
          <LogoProblem text={save.isError ? logoRefusalText(i18n, t, save.error) : undefined} />
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" disabled={save.isPending}>
              {t("logoCancel")}
            </Button>
          </DialogClose>
          <Button variant="primary" isLoading={save.isPending} onClick={handleSave}>
            {t("logoSave")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
