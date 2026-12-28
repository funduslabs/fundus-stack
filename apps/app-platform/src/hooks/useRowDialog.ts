import { useState } from "react";
import type { IRowDialog } from "../interfaces/IRowDialog.ts";

/**
 * Keeps which action the user chose in the menu of a row and whether its
 * dialog is open. The choice stays while the dialog closes, so it does not
 * go blank on the way out.
 *
 * @returns The choice, its dialog's state and what chooses.
 */
export function useRowDialog<TChoice>(): IRowDialog<TChoice> {
  const [choice, setChoice] = useState<{ readonly value: TChoice; readonly id: number }>();
  const [open, setOpen] = useState(false);
  return {
    choice: choice?.value,
    id: choice?.id ?? 0,
    state: { open, onOpenChange: setOpen },
    choose: (value) => {
      setChoice((previous) => ({ value, id: (previous?.id ?? 0) + 1 }));
      setOpen(true);
    },
  };
}
