import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Bot } from "lucide-react";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountsTableProps } from "../interfaces/IServiceAccountsTableProps.ts";
import { useServiceAccountColumns } from "../hooks/useServiceAccountColumns.tsx";
import { useServiceAccountRowActions } from "../hooks/useServiceAccountRowActions.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The service accounts read so far; a row opens the account.
 *
 * @param props The query of the service accounts and the search it was made with.
 * @returns The table.
 */
export function ServiceAccountsTable({ accounts, search }: IServiceAccountsTableProps): JSX.Element {
  const { session } = useHost();
  const t = useDirectoryText();
  const navigate = useNavigate();
  const columns = useServiceAccountColumns(search);
  const isSearching = search !== "";
  const { getRowActions, confirmation, close } = useServiceAccountRowActions();
  function handleRowClick(account: IServiceAccount): void {
    void navigate({ to: `/organization/service-accounts/${account.id}` });
  }
  return (
    <>
      <DataTable
        caption={t("serviceAccountsCaption", { tenant: session.tenant.name })}
        columns={columns}
        rows={accounts.data?.pages.flatMap((page) => page.items) ?? []}
        getRowId={(account) => account.id}
        getRowLabel={(account) => account.name ?? account.id}
        onRowClick={handleRowClick}
        getRowActions={getRowActions}
        isLoading={accounts.isPending}
        emptyState={
          <EmptyState
            icon={<Bot />}
            title={t.fixed(isSearching ? "serviceAccountsNoMatch" : "serviceAccountsEmpty")}
            description={t.fixed(
              isSearching ? "serviceAccountsNoMatchDescription" : "serviceAccountsEmptyDescription",
            )}
          />
        }
      />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
