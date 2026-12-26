import { Button } from "@fundusstack/module-sdk/components";
import { ImageUp } from "lucide-react";
import { type ChangeEvent, type JSX, useRef, useState } from "react";
import { LOGO_FILE } from "../constants/LOGO_FILE.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IChosenLogo } from "../interfaces/IChosenLogo.ts";
import type { ILogoChooserProps } from "../interfaces/ILogoChooserProps.ts";
import { readLogoFile } from "../services/readLogoFile.ts";
import { LogoDialog } from "./LogoDialog.tsx";
import { LogoProblem } from "./LogoProblem.tsx";
import { RemoveLogoButton } from "./RemoveLogoButton.tsx";

/**
 * The buttons that upload, change and remove the logo. A chosen file is shown
 * in a dialog first, which saves it.
 *
 * @param props Whether there is a logo.
 * @returns The buttons.
 */
export function LogoChooser({ hasLogo }: ILogoChooserProps): JSX.Element {
  const t = useTenancyText();
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<IChosenLogo | undefined>();
  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const { currentTarget } = event;
    const [file] = currentTarget.files ?? [];
    if (file === undefined) return;
    void readLogoFile(file).then(setChosen);
    // So the same file can be chosen again.
    currentTarget.value = "";
  }
  function handleClose(): void {
    setChosen(undefined);
  }
  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        accept={LOGO_FILE.accept}
        aria-label={t("logoFile")}
        onChange={handleFileChange}
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => input.current?.click()}>
          <ImageUp aria-hidden /> {t(hasLogo ? "logoChange" : "logoUpload")}
        </Button>
        {hasLogo && <RemoveLogoButton onConfirm={handleClose} />}
      </div>
      <LogoProblem text={chosen?.problem === undefined ? undefined : t(chosen.problem)} />
      <LogoDialog chosen={chosen} onClose={handleClose} />
    </>
  );
}
