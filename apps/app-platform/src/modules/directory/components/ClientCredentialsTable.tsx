import { useServiceAccountCredentials } from "@fundusstack/platform-sdk/react";
import { Alert, Button, Card, DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { KeyRound } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IClientCredentialsTableProps } from "../interfaces/IClientCredentialsTableProps.ts";
import { useClientCredentialColumns } from "../hooks/useClientCredentialColumns.tsx";
import { useClientCredentialRowActions } from "../hooks/useClientCredentialRowActions.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The open client credentials of a service account, page by page, or why
 * they could not be read.
 *
 * @param props The account, whether the viewer may revoke, and the question before revoking.
 * @returns The table in a card.
 */
export function ClientCredentialsTable({
  serviceAccount,
  canManage,
  onRevoke,
}: IClientCredentialsTableProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const credentials = useServiceAccountCredentials(serviceAccount.id);
  const columns = useClientCredentialColumns();
  const getRowActions = useClientCredentialRowActions(canManage, onRevoke);
  function handleMore(): void {
    void credentials.fetchNextPage();
  }
  if (credentials.isError) return <Alert tone="danger">{errorText(i18n, credentials.error)}</Alert>;
  return (
    <Card>
      <DataTable
        caption={t("serviceAccountsCredentialsCaption", { name: serviceAccount.name })}
        columns={columns}
        rows={credentials.data?.pages.flatMap((page) => page.items) ?? []}
        getRowId={(credential) => credential.id}
        getRowLabel={(credential) => credential.name ?? credential.id}
        getRowActions={getRowActions}
        isLoading={credentials.isPending}
        loadingRowCount={2}
        emptyState={<CredentialsEmpty />}
      />
      {credentials.hasNextPage && (
        <div className="flex justify-center border-t border-border-subtle p-3">
          <Button size="sm" variant="ghost" disabled={credentials.isFetchingNextPage} onClick={handleMore}>
            {i18n.fixed("common.loadMore")}
          </Button>
        </div>
      )}
    </Card>
  );
}

/**
 * What the table says without a credential.
 *
 * @returns The empty state.
 */
function CredentialsEmpty(): JSX.Element {
  const t = useDirectoryText();
  return (
    <EmptyState
      size="compact"
      icon={<KeyRound />}
      title={t.fixed("serviceAccountsCredentialsEmpty")}
      description={t.fixed("serviceAccountsCredentialsEmptyDescription")}
    />
  );
}
