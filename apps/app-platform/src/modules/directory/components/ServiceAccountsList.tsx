import { useServiceAccounts } from "@fundusstack/platform-sdk/react";
import { Alert, Button, Card } from "@fundusstack/module-sdk/components";
import { type JSX, useDeferredValue, useState } from "react";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { ServiceAccountsTable } from "./ServiceAccountsTable.tsx";
import { ServiceAccountsToolbar } from "./ServiceAccountsToolbar.tsx";

/**
 * The service accounts by name, page by page, or why they could not be read,
 * with a search of two characters or more by the platform above them.
 *
 * @returns The list.
 */
export function ServiceAccountsList(): JSX.Element {
  const { i18n } = useHost();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  const query = deferredSearch.length >= MIN_SEARCH_LENGTH ? deferredSearch : "";
  const accounts = useServiceAccounts({ filter: query === "" ? {} : { search: query }, sort: "name" });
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
    <>
      <ServiceAccountsToolbar search={search} onSearchChange={setSearch} />
      <Card>
        <ServiceAccountsTable accounts={accounts} search={query} />
        {accounts.hasNextPage && (
          <div className="flex justify-center border-t border-border-subtle p-3">
            <Button size="sm" variant="ghost" disabled={accounts.isFetchingNextPage} onClick={handleMore}>
              {i18n.fixed("common.loadMore")}
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}
