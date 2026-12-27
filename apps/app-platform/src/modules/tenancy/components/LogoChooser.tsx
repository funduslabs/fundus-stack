import { type JSX, useState } from "react";
import type { IChosenLogo } from "../interfaces/IChosenLogo.ts";
import type { ILogoChooserProps } from "../interfaces/ILogoChooserProps.ts";
import { readLogoFile } from "../services/readLogoFile.ts";
import { CurrentLogo } from "./CurrentLogo.tsx";
import { LogoDialog } from "./LogoDialog.tsx";
import { LogoDropzone } from "./LogoDropzone.tsx";

/**
 * The current logo with its buttons, or without one the box that takes one.
 * A dialog takes another logo, and shows every file before it is saved.
 *
 * @param props Whether there is a logo.
 * @returns The logo or the box.
 */
export function LogoChooser({ hasLogo }: ILogoChooserProps): JSX.Element {
  const [isChanging, setIsChanging] = useState(false);
  const [chosen, setChosen] = useState<IChosenLogo | undefined>();
  function handleFile(file: File): void {
    void readLogoFile(file).then(setChosen);
  }
  function handleChange(): void {
    setIsChanging(true);
  }
  function handleClose(): void {
    setIsChanging(false);
    setChosen(undefined);
  }
  return (
    <>
      {hasLogo ? (
        <CurrentLogo onChange={handleChange} />
      ) : (
        <LogoDropzone chosen={isChanging ? undefined : chosen} onFile={handleFile} />
      )}
      <LogoDialog
        isOpen={isChanging || chosen?.url !== undefined}
        chosen={chosen}
        onFile={handleFile}
        onClose={handleClose}
      />
    </>
  );
}
