import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IServiceAccountActionsProps } from "../interfaces/IServiceAccountActionsProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Suspends an active service account, reactivates a suspended one, and
 * deletes it; suspending and deleting ask first.
 *
 * @param props The account's status and the changes.
 * @returns The buttons.
 */
export function ServiceAccountActions({ status, actions }: IServiceAccountActionsProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <>
      {status === "active" && (
        <Button ref={actions.statusButton} onClick={actions.handleSuspend}>
          {t.fixed("serviceAccountsDetailSuspend")}
        </Button>
      )}
      {status === "suspended" && (
        <Button
          ref={actions.statusButton}
          disabled={actions.update.isPending}
          onClick={actions.handleReactivate}
        >
          {t.fixed("serviceAccountsDetailReactivate")}
        </Button>
      )}
      <Button variant="danger" onClick={actions.handleDelete}>
        {t.fixed("serviceAccountsDetailDelete")}
      </Button>
    </>
  );
}
