// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import { useRequestedAction } from "@funduslabs/module-sdk";
import type { ServiceAccount } from "@funduslabs/platform-sdk";
import { useServiceAccounts } from "@funduslabs/platform-sdk/react";
import {
  Alert,
  Button,
  Card,
  DataTable,
  type DataTableColumn,
  EmptyState,
  Link as UiLink,
  Page,
  PageHeader,
} from "@funduslabs/ui";
import { Link } from "@tanstack/react-router";
import { Bot, Plus } from "lucide-react";
import { useState } from "react";
import { errorText } from "../../api/errorText.ts";
import { formatDate } from "../../i18n/formatDate.ts";
import { useHost } from "../../host/HostContext.tsx";
import { useHolds } from "../../host/useHolds.ts";
import { useReturnFocus } from "../../host/useReturnFocus.ts";
import { CreateServiceAccountDialog } from "./CreateServiceAccountDialog.tsx";
import { ServiceAccountStatusBadge } from "./ServiceAccountStatusBadge.tsx";
import { useUserNames } from "./useUserNames.ts";

/**
 * `/organization/service-accounts`: the service accounts of the
 * organisation (ADR G-0012 §3, §8) with status, owner and expiry, and
 * creating one for whoever holds `platform.manage_service_accounts`, also
 * with the command menu (`?action=create`).
 */
export function ServiceAccountsPage() {
  const { i18n, session } = useHost();
  const canManage = useHolds("platform.manage_service_accounts");
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(canManage));
  const returnFocus = useReturnFocus();
  const accounts = useServiceAccounts({ sort: "name" });
  const { nameOf } = useUserNames();
  const rows = accounts.data?.pages.flatMap((page) => page.items) ?? [];
  const never = i18n.t("serviceAccounts.never");
  const columns: DataTableColumn<ServiceAccount>[] = [
    {
      id: "name",
      header: i18n.t("serviceAccounts.columns.name"),
      cell: (account) => (
        <span className="flex flex-col">
          <UiLink asChild className="self-start font-medium">
            <Link to={`/organization/service-accounts/${account.id}`}>{account.name}</Link>
          </UiLink>
          {account.description !== undefined && account.description !== "" && (
            <span className="text-sm text-fg-muted">{account.description}</span>
          )}
        </span>
      ),
    },
    {
      id: "status",
      header: i18n.t("serviceAccounts.columns.status"),
      cell: (account) => <ServiceAccountStatusBadge serviceAccount={account} />,
    },
    {
      id: "owner",
      header: i18n.t("serviceAccounts.columns.owner"),
      cell: (account) => (
        <span className="text-fg-muted">{account.ownerId === undefined ? "" : nameOf(account.ownerId)}</span>
      ),
    },
    {
      id: "expiresAt",
      header: i18n.t("serviceAccounts.columns.expires"),
      cell: (account) => <span className="text-fg-muted">{formatDate(i18n, account.expiresAt, never)}</span>,
    },
    {
      id: "createdAt",
      header: i18n.t("serviceAccounts.columns.created"),
      align: "end",
      cell: (account) => <span className="text-fg-muted">{formatDate(i18n, account.createdAt, "")}</span>,
    },
  ];
  const createButton = canManage && (
    <Button
      variant="primary"
      onClick={(event) => {
        returnFocus.remember(event.currentTarget);
        setCreating(true);
      }}
    >
      <Plus /> {i18n.t("serviceAccounts.create")}
    </Button>
  );

  return (
    <Page width="wide">
      <PageHeader
        title={i18n.t("serviceAccounts.title")}
        description={i18n.t("serviceAccounts.description")}
        actions={createButton}
      />
      {accounts.isError ? (
        <Alert
          tone="danger"
          actions={<Button onClick={() => void accounts.refetch()}>{i18n.t("common.retry")}</Button>}
        >
          {errorText(i18n, accounts.error)}
        </Alert>
      ) : (
        <Card className="overflow-hidden">
          <DataTable
            caption={i18n.t("serviceAccounts.caption", { tenant: session.tenant.name })}
            columns={columns}
            rows={rows}
            getRowId={(account) => account.id}
            loading={accounts.isPending}
            emptyState={
              <EmptyState
                icon={<Bot />}
                title={i18n.t("serviceAccounts.empty")}
                description={i18n.t("serviceAccounts.emptyDescription")}
              />
            }
          />
          {accounts.hasNextPage && (
            <div className="flex justify-center border-t border-border-subtle p-3">
              <Button
                size="sm"
                variant="ghost"
                disabled={accounts.isFetchingNextPage}
                onClick={() => void accounts.fetchNextPage()}
              >
                {i18n.t("common.loadMore")}
              </Button>
            </div>
          )}
        </Card>
      )}
      {/* Mounted while open, so every opening starts with an empty form. */}
      {canManage && creating && (
        <CreateServiceAccountDialog
          open
          onOpenChange={setCreating}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        />
      )}
    </Page>
  );
}
