import { useState } from "react";
import type { IChosenLogo } from "../interfaces/IChosenLogo.ts";

/**
 * The file a dialog shows: the chosen one, and the last one while the dialog
 * fades out, or its content would change for a moment.
 *
 * @param isOpen Whether the dialog is open.
 * @param chosen The chosen file, if any.
 * @returns The file to show.
 */
export function useShownLogo(isOpen: boolean, chosen: IChosenLogo | undefined): IChosenLogo | undefined {
  const [shown, setShown] = useState(chosen);
  if (isOpen && chosen !== shown) setShown(chosen);
  return shown;
}
