import { type JSX, useRef } from "react";
import type { ISafeDeleteDialogProps } from "../interfaces/ISafeDeleteDialogProps.ts";
import { AlertDialog, AlertDialogContent } from "./AlertDialog.tsx";
import { SafeDeleteForm } from "./SafeDeleteForm.tsx";

/**
 * Asks before a deletion that others would notice: the user types a word,
 * usually the name of what is deleted, before they can confirm. This
 * prevents mistakes only; the service still decides who may delete.
 *
 * @param props See {@link ISafeDeleteDialogProps}.
 * @returns The dialog.
 */
export function SafeDeleteDialog({
  open,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...question
}: ISafeDeleteDialogProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  function handleOpenAutoFocus(event: Event): void {
    onOpenAutoFocus?.(event);
    if (inputRef.current === null) return;
    // Straight to the field instead of the cancel button.
    event.preventDefault();
    inputRef.current.focus();
  }
  return (
    <AlertDialog open={open} onOpenChange={question.onOpenChange}>
      <AlertDialogContent onOpenAutoFocus={handleOpenAutoFocus} onCloseAutoFocus={onCloseAutoFocus}>
        <SafeDeleteForm {...question} inputRef={inputRef} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
