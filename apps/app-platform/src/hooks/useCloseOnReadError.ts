import { useEffect } from "react";
import { useWriteErrorToast } from "./useWriteErrorToast.ts";
import type { IDialogState } from "../interfaces/IDialogState.ts";

/**
 * Gives a dialog up whose data cannot be read, with the reason in a toast.
 *
 * @param error The error of the read, or `null`.
 * @param dialog Whether the dialog is asked for, and how to close it.
 */
export function useCloseOnReadError(error: Error | null, { open, onOpenChange }: IDialogState): void {
  const showError = useWriteErrorToast();
  useEffect(() => {
    if (error === null || !open) return;
    showError(error);
    onOpenChange(false);
  }, [error, open, onOpenChange, showError]);
}
