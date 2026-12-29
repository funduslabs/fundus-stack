import { DialogBody, DialogDescription, DialogHeader, DialogTitle } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { ILogoDropzoneProps } from "../interfaces/ILogoDropzoneProps.ts";
import { LogoDropzone } from "./LogoDropzone.tsx";

/**
 * The first step of a new logo: the box that takes its file.
 *
 * @param props The last file and what takes a new one.
 * @returns The content of the dialog.
 */
export function LogoFileStep(props: ILogoDropzoneProps): JSX.Element {
  const t = useTenancyText();
  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.fixed("logoChange")}</DialogTitle>
        <DialogDescription>{t.fixed("logoChangeDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4 pb-6">
        <LogoDropzone {...props} />
      </DialogBody>
    </>
  );
}
