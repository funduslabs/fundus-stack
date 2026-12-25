import type { IChosenLogo } from "./IChosenLogo.ts";

/** Props of `LogoDialog`. */
export interface ILogoDialogProps {
  /** The chosen file; the dialog is open while there is one with an image. */
  readonly chosen: IChosenLogo | undefined;
  /** Closes the dialog. */
  readonly onClose: () => void;
}
