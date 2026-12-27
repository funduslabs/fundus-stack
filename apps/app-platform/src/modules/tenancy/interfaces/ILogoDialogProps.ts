import type { IChosenLogo } from "./IChosenLogo.ts";

/** Props of `LogoDialog`. */
export interface ILogoDialogProps {
  /** Whether the dialog is open. */
  readonly isOpen: boolean;
  /** The chosen file; until there is one with an image, the dialog takes one. */
  readonly chosen: IChosenLogo | undefined;
  /** Receives a file dropped or chosen in the dialog. */
  readonly onFile: (file: File) => void;
  /** Closes the dialog. */
  readonly onClose: () => void;
}
