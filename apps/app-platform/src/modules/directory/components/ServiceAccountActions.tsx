import { Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountActionsProps } from "../interfaces/IServiceAccountActionsProps.ts";

/**
 * Suspends an active service account, reactivates a suspended one, and
 * deletes it; suspending and deleting ask first.
 *
 * @param props The account's status and the changes.
 * @returns The buttons.
 */
export function ServiceAccountActions({ status, actions }: IServiceAccountActionsProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <>
      {status === "active" && (
        <Button ref={actions.statusButton} onClick={actions.handleSuspend}>
          {i18n.t("serviceAccounts.detail.suspend")}
        </Button>
      )}
      {status === "suspended" && (
        <Button
          ref={actions.statusButton}
          disabled={actions.update.isPending}
          onClick={actions.handleReactivate}
        >
          {i18n.t("serviceAccounts.detail.reactivate")}
        </Button>
      )}
      <Button variant="danger" onClick={actions.handleDelete}>
        {i18n.t("serviceAccounts.detail.delete")}
      </Button>
    </>
  );
}
