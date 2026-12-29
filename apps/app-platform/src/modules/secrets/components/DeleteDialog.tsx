import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX, MouseEvent } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IDeleteDialogProps } from "../interfaces/IDeleteDialogProps.ts";
import { blockingConsumersOf } from "../services/blockingConsumersOf.ts";
import { DeletionRefusal } from "./DeletionRefusal.tsx";

/**
 * Asks before something is deleted and stays open until the platform
 * answered. While services still use it, the platform refuses: the dialog
 * then lists them and no longer offers to delete.
 *
 * @param props The question, the deletion and what follows it.
 * @returns The dialog.
 */
export function DeleteDialog(props: IDeleteDialogProps): JSX.Element {
  const { deletion, onOpenChange, onDeleted } = props;
  const t = useSecretsText();
  const returnFocus = useDialogReturnFocus();
  const blocking = blockingConsumersOf(deletion.error);
  function handleOpenChange(isShown: boolean): void {
    if (deletion.isPending) return;
    deletion.reset();
    onOpenChange(isShown);
  }
  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    // Stays open until the platform answered.
    event.preventDefault();
    deletion.mutate(undefined, { onSuccess: onDeleted });
  }
  return (
    <AlertDialog open={props.isShown} onOpenChange={handleOpenChange}>
      <AlertDialogContent {...returnFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{props.title}</AlertDialogTitle>
          <AlertDialogDescription>{props.description}</AlertDialogDescription>
        </AlertDialogHeader>
        {deletion.error !== null && <DeletionRefusal error={deletion.error} blocking={blocking} />}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deletion.isPending}>
            {t.fixed(blocking === undefined ? "cancel" : "close")}
          </AlertDialogCancel>
          {blocking === undefined && (
            <AlertDialogAction variant="danger" disabled={deletion.isPending} onClick={handleClick}>
              {props.confirm}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
