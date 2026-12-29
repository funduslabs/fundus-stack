import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { useRef, useState } from "react";
import { useReturnFocus } from "../../../hooks/useReturnFocus.ts";
import type { IServiceAccountActions } from "../interfaces/IServiceAccountActions.ts";
import type { IServiceAccountConfirmation } from "../interfaces/IServiceAccountConfirmation.ts";
import { useDeleteServiceAccount } from "./useDeleteServiceAccount.ts";
import { useUpdateServiceAccount } from "./useUpdateServiceAccount.ts";

/**
 * Suspending, reactivating and deleting a service account, the first and
 * the last after a question.
 *
 * @param serviceAccount The account as shown.
 * @param onDeleted Runs once the account is deleted, instead of going back to the list.
 * @returns The changes and the question.
 */
export function useServiceAccountActions(
  serviceAccount: IServiceAccount,
  onDeleted?: () => void,
): IServiceAccountActions {
  const [confirming, setConfirming] = useState<IServiceAccountConfirmation>(null);
  // "Suspend" becomes "Reactivate"; focus goes to whichever is shown.
  const statusButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useReturnFocus(statusButton);
  function handleDeleted(): void {
    setConfirming(null);
    onDeleted?.();
  }
  const update = useUpdateServiceAccount(() => setConfirming(null));
  const remove = useDeleteServiceAccount(() => setConfirming(null), onDeleted && handleDeleted);
  return {
    confirming,
    statusButton,
    returnFocus,
    update,
    remove,
    handleSuspend: (event) => {
      returnFocus.remember(event.currentTarget);
      setConfirming("suspend");
    },
    handleReactivate: () => update.mutate({ serviceAccount, changes: { status: "active" } }),
    handleDelete: (event) => {
      returnFocus.remember(event.currentTarget);
      setConfirming("delete");
    },
    handleOpenChange: (open) => {
      if (!open) setConfirming(null);
    },
    handleConfirm: (event) => {
      // Stays open until the platform answered.
      event.preventDefault();
      if (confirming === "delete") remove.mutate(serviceAccount);
      else update.mutate({ serviceAccount, changes: { status: "suspended" } });
    },
  };
}
