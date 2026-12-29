import { FileDropzone } from "@fundusstack/module-sdk/components";
import { ImageUp } from "lucide-react";
import type { JSX } from "react";
import { LOGO_FILE } from "../constants/LOGO_FILE.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { ILogoDropzoneProps } from "../interfaces/ILogoDropzoneProps.ts";
import { LogoProblem } from "./LogoProblem.tsx";

/**
 * The box that takes a file as the logo, with what is wrong with the last one.
 *
 * @param props The last file and what takes a new one.
 * @returns The box.
 */
export function LogoDropzone({ chosen, onFile }: ILogoDropzoneProps): JSX.Element {
  const t = useTenancyText();
  const hint = (
    <>
      <span className="block">{t.fixed("logoHint")}</span>
      <span className="block">{t.fixed("logoFormats")}</span>
    </>
  );
  return (
    <>
      <FileDropzone
        title={t("logoUpload")}
        hint={hint}
        label={t("logoFile")}
        icon={<ImageUp />}
        accept={LOGO_FILE.accept}
        onFile={onFile}
      />
      <LogoProblem text={chosen?.problem === undefined ? undefined : t.fixed(chosen.problem)} />
    </>
  );
}
