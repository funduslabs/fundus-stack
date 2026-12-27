import type { IChosenLogo } from "./IChosenLogo.ts";

/** Props of `LogoDropzone`. */
export interface ILogoDropzoneProps {
  /** The file chosen last, for what is wrong with it. */
  readonly chosen: IChosenLogo | undefined;
  /** Receives a file dropped or chosen. */
  readonly onFile: (file: File) => void;
}
