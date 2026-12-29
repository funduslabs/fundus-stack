import { Button } from "@fundusstack/module-sdk/components";
import { ImageUp } from "lucide-react";
import type { JSX } from "react";
import { useOrganizationLogo } from "../../../hooks/useOrganizationLogo.ts";
import { logoUrlOf } from "../../../services/logoUrlOf.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { ICurrentLogoProps } from "../interfaces/ICurrentLogoProps.ts";
import { LogoPreview } from "./LogoPreview.tsx";
import { RemoveLogoButton } from "./RemoveLogoButton.tsx";

/**
 * The logo the organisation has, as the navigation shows it, and for who may
 * change it the buttons that change and remove it.
 *
 * @param props What opens the dialog for a new logo.
 * @returns The logo and its buttons.
 */
export function CurrentLogo({ onChange }: ICurrentLogoProps): JSX.Element {
  const t = useTenancyText();
  const logo = useOrganizationLogo();
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <LogoPreview file={logoUrlOf(logo.data?.data.attributes.image)} label={t("logoCurrent")} />
      {onChange !== undefined && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={onChange}>
            <ImageUp aria-hidden /> {t.fixed("logoChange")}
          </Button>
          <RemoveLogoButton />
        </div>
      )}
    </div>
  );
}
