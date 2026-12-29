import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ILeaveDialogProps } from "../interfaces/ILeaveDialogProps.ts";

/**
 * Asks what happens to unsaved changes before the user leaves the page:
 * save them, discard them or stay.
 *
 * @param props The waiting navigation and what the page can do.
 * @returns The dialog.
 */
export function LeaveDialog(props: ILeaveDialogProps): JSX.Element {
  const { guard, isSaving, isSaveDisabled = false, onDiscard } = props;
  const { i18n } = useHost();
  function handleOpenChange(isOpen: boolean): void {
    if (!isOpen && !isSaving) guard.stay();
  }
  return (
    <AlertDialog open={guard.isAsking} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{i18n.fixed("unsavedChanges.title")}</AlertDialogTitle>
          <AlertDialogDescription>{i18n.fixed("unsavedChanges.description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSaving}>{i18n.fixed("unsavedChanges.stay")}</AlertDialogCancel>
          {/* Plain buttons: the dialog closes once the navigation goes on or is given up. */}
          <Button disabled={isSaving} onClick={onDiscard}>
            {i18n.fixed("unsavedChanges.discard")}
          </Button>
          <Button
            variant="primary"
            disabled={isSaveDisabled}
            isLoading={isSaving}
            onClick={guard.saveAndLeave}
          >
            {i18n.fixed("unsavedChanges.save")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
