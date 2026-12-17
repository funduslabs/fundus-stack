import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type JSX, type MouseEvent, useState } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useReturnFocus } from "../../../hooks/useReturnFocus.ts";
import { CreateServiceAccountDialog } from "./CreateServiceAccountDialog.tsx";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
import { ServiceAccountsList } from "./ServiceAccountsList.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * `/organization/service-accounts`: the service accounts of the
 * organisation (ADR G-0012 §3, §8) with status, owner and expiry, and
 * creating one for whoever holds `platform.manage_service_accounts`, also
 * with the command menu (`?action=create`).
 *
 * @returns The page.
 */
export function ServiceAccountsPage(): JSX.Element {
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(canManage));
  const returnFocus = useReturnFocus();
  function handleCreate(event: MouseEvent<HTMLButtonElement>): void {
    returnFocus.remember(event.currentTarget);
    setIsCreating(true);
  }
  const createButton = canManage && (
    <Button variant="primary" onClick={handleCreate}>
      <Plus /> {t("serviceAccountsCreate")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={t("serviceAccountsTitle")} actions={createButton} />
      <ServiceAccountsList />
      {/* Mounted while open, so every opening starts with an empty form. */}
      {canManage && isCreating && (
        <CreateServiceAccountDialog
          open
          onOpenChange={setIsCreating}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        />
      )}
    </Page>
  );
}
