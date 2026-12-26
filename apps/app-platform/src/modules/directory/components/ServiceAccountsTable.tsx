import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Bot } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountsTableProps } from "../interfaces/IServiceAccountsTableProps.ts";
import { useServiceAccountColumns } from "../hooks/useServiceAccountColumns.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The service accounts read so far; a row opens the account.
 *
 * @param props The query of the service accounts.
 * @returns The table.
 */
export function ServiceAccountsTable({ accounts }: IServiceAccountsTableProps): JSX.Element {
  const { session } = useHost();
  const t = useDirectoryText();
  const navigate = useNavigate();
  const columns = useServiceAccountColumns();
  function handleRowClick(account: IServiceAccount): void {
    void navigate({ to: `/organization/service-accounts/${account.id}` });
  }
  return (
    <DataTable
      caption={t("serviceAccountsCaption", { tenant: session.tenant.name })}
      columns={columns}
      rows={accounts.data?.pages.flatMap((page) => page.items) ?? []}
      getRowId={(account) => account.id}
      onRowClick={handleRowClick}
      isLoading={accounts.isPending}
      emptyState={
        <EmptyState
          icon={<Bot />}
          title={t("serviceAccountsEmpty")}
          description={t("serviceAccountsEmptyDescription")}
        />
      }
    />
  );
}
