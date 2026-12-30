import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@fundusstack/module-sdk/components";
import { type JSX, useId, useState } from "react";
import { useRowReturnFocus } from "../hooks/useRowReturnFocus.ts";
import type { IConfirmDialogProps } from "../interfaces/IConfirmDialogProps.ts";
import { ConfirmDialogDetails } from "./ConfirmDialogDetails.tsx";
import { ConfirmDialogFooter } from "./ConfirmDialogFooter.tsx";
import { ConfirmWordDialog } from "./ConfirmWordDialog.tsx";

/**
 * Asks before a change of a row (`AlertDialog` of
 * `@fundusstack/module-sdk/components`). Open while `confirmation` is set; `onClose` clears it.
 * The confirm button cannot be pressed twice; closing gives focus back.
 * With a `word` it is a `SafeDeleteDialog`, where the user types that word first.
 *
 * @param props See {@link IConfirmDialogProps}.
 * @returns The dialog.
 */
export function ConfirmDialog({ confirmation, onClose }: IConfirmDialogProps): JSX.Element {
  const [isRunning, setIsRunning] = useState(false);
  const focus = useRowReturnFocus();
  const descriptionId = useId();
  const detailsId = useId();
  function handleConfirm(): void {
    if (confirmation === undefined || isRunning) return;
    setIsRunning(true);
    void Promise.resolve(confirmation.run()).finally(() => {
      setIsRunning(false);
      onClose();
    });
  }
  function handleOpenChange(isOpen: boolean): void {
    if (!isOpen && !isRunning) onClose();
  }
  if (confirmation?.word !== undefined) {
    return <ConfirmWordDialog confirmation={confirmation} focus={focus} onOpenChange={handleOpenChange} />;
  }
  return (
    <AlertDialog open={confirmation !== undefined} onOpenChange={handleOpenChange}>
      {confirmation !== undefined && (
        <AlertDialogContent
          {...focus}
          aria-describedby={confirmation.details?.length ? `${descriptionId} ${detailsId}` : descriptionId}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation.title}</AlertDialogTitle>
            <AlertDialogDescription id={descriptionId}>{confirmation.description}</AlertDialogDescription>
          </AlertDialogHeader>
          {confirmation.details !== undefined && confirmation.details.length > 0 && (
            <ConfirmDialogDetails id={detailsId} details={confirmation.details} />
          )}
          <ConfirmDialogFooter confirmation={confirmation} isRunning={isRunning} onConfirm={handleConfirm} />
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
