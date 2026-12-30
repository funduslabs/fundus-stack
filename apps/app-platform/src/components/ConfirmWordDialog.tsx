import { SafeDeleteDialog } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IConfirmWordDialogProps } from "../interfaces/IConfirmWordDialogProps.ts";

/**
 * The `ConfirmDialog` of a confirmation with a `word`: the user types it before they can confirm.
 *
 * @param props See {@link IConfirmWordDialogProps}.
 * @returns The dialog.
 */
export function ConfirmWordDialog({
  confirmation,
  focus,
  onOpenChange,
}: IConfirmWordDialogProps): JSX.Element {
  function handleConfirm(): void {
    void confirmation.run();
  }
  return (
    <SafeDeleteDialog
      {...focus}
      open
      onOpenChange={onOpenChange}
      title={confirmation.title}
      description={confirmation.description}
      word={confirmation.word}
      confirmLabel={confirmation.confirm}
      onConfirm={handleConfirm}
    />
  );
}
