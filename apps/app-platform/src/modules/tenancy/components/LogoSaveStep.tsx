import {
  Button,
  DialogBody,
  DialogClose,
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
import type { ILogoSaveStepProps } from "../interfaces/ILogoSaveStepProps.ts";
import { logoRefusalText } from "../services/logoRefusalText.ts";
import { LogoPreview } from "./LogoPreview.tsx";
import { LogoProblem } from "./LogoProblem.tsx";

/**
 * The last step of a new logo: shows it in the navigation and saves it. Why
 * the platform refuses it stays in the dialog.
 *
 * @param props The image and what follows the save.
 * @returns The content of the dialog.
 */
export function LogoSaveStep({ url, isFromSvg, onSaved }: ILogoSaveStepProps): JSX.Element {
  const { i18n } = useHost();
  const t = useTenancyText();
  const save = useSaveOrganizationLogo();
  function handleSave(): void {
    const [, base64 = ""] = url.split(",");
    save.mutate(base64, { onSuccess: onSaved });
  }
  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.fixed("logoPreviewTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("logoPreviewDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <LogoPreview file={url} label={t("logoPreview")} />
        {isFromSvg && <Text tone="muted">{t.fixed("logoFromSvg")}</Text>}
        <LogoProblem text={save.isError ? logoRefusalText(i18n, t, save.error) : undefined} />
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="ghost" disabled={save.isPending}>
            {t.fixed("logoCancel")}
          </Button>
        </DialogClose>
        <Button variant="primary" isLoading={save.isPending} onClick={handleSave}>
          {t.fixed("logoSave")}
        </Button>
      </DialogFooter>
    </>
  );
}
