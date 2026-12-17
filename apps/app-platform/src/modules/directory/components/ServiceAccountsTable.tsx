import type { ServiceAccount } from "@fundusstack/platform-sdk";
import { DataTable, EmptyState } from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { Bot } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountsTableProps } from "../interfaces/IServiceAccountsTableProps.ts";
import { useServiceAccountColumns } from "../hooks/useServiceAccountColumns.tsx";

/**
 * The service accounts read so far; a row opens the account.
 *
 * @param props The query of the service accounts.
 * @returns The table.
 */
export function ServiceAccountsTable({ accounts }: IServiceAccountsTableProps): JSX.Element {
  const { i18n, session } = useHost();
  const navigate = useNavigate();
  const columns = useServiceAccountColumns();
  function handleRowClick(account: ServiceAccount): void {
    void navigate({ to: `/organization/service-accounts/${account.id}` });
  }
  return (
    <DataTable
      caption={i18n.t("serviceAccounts.caption", { tenant: session.tenant.name })}
      columns={columns}
      rows={accounts.data?.pages.flatMap((page) => page.items) ?? []}
      getRowId={(account) => account.id}
      onRowClick={handleRowClick}
      isLoading={accounts.isPending}
      emptyState={
        <EmptyState
          icon={<Bot />}
          title={i18n.t("serviceAccounts.empty")}
          description={i18n.t("serviceAccounts.emptyDescription")}
        />
      }
    />
  );
}
