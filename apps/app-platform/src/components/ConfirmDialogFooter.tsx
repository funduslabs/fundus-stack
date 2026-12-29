import { AlertDialogAction, AlertDialogCancel, AlertDialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX, MouseEvent } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IConfirmDialogFooterProps } from "../interfaces/IConfirmDialogFooterProps.ts";

/**
 * The actions of a confirmation: back, and the confirming action, which
 * keeps the dialog open until the change is done.
 *
 * @param props See {@link IConfirmDialogFooterProps}.
 * @returns The footer of the dialog.
 */
export function ConfirmDialogFooter({
  confirmation,
  isRunning,
  onConfirm,
}: IConfirmDialogFooterProps): JSX.Element {
  const { i18n } = useHost();
  function handleClick(event: MouseEvent): void {
    // Stays open until the change is done.
    event.preventDefault();
    onConfirm();
  }
  return (
    <AlertDialogFooter>
      <AlertDialogCancel disabled={isRunning}>{i18n.fixed("admin.back")}</AlertDialogCancel>
      <AlertDialogAction
        variant={confirmation.isDanger === true ? "danger" : "primary"}
        aria-disabled={isRunning || undefined}
        onClick={handleClick}
      >
        {confirmation.confirm}
      </AlertDialogAction>
    </AlertDialogFooter>
  );
}
