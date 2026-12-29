import { useServiceAccounts } from "@fundusstack/platform-sdk/react";
import { Alert, Button, Card } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { ServiceAccountsTable } from "./ServiceAccountsTable.tsx";

/**
 * The service accounts by name, page by page, or why they could not be read.
 *
 * @returns The list.
 */
export function ServiceAccountsList(): JSX.Element {
  const { i18n } = useHost();
  const accounts = useServiceAccounts({ sort: "name" });
  function handleRetry(): void {
    void accounts.refetch();
  }
  function handleMore(): void {
    void accounts.fetchNextPage();
  }
  if (accounts.isError) {
    return (
      <Alert tone="danger" actions={<Button onClick={handleRetry}>{i18n.fixed("common.retry")}</Button>}>
        {errorText(i18n, accounts.error)}
      </Alert>
    );
  }
  return (
    <Card>
      <ServiceAccountsTable accounts={accounts} />
      {accounts.hasNextPage && (
        <div className="flex justify-center border-t border-border-subtle p-3">
          <Button size="sm" variant="ghost" disabled={accounts.isFetchingNextPage} onClick={handleMore}>
            {i18n.fixed("common.loadMore")}
          </Button>
        </div>
      )}
    </Card>
  );
}
