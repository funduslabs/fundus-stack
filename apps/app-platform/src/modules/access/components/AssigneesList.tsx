import { Button, DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useOpenPrincipal } from "../../../hooks/useOpenPrincipal.ts";
import type { IAssigneesListProps } from "../interfaces/IAssigneesListProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The assignees read so far, with a button that reads the next page.
 *
 * @param props The query, and the rows with their columns and menu.
 * @returns The table, or the read error.
 */
export function AssigneesList({ query, table }: IAssigneesListProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const handleRowClick = useOpenPrincipal();
  function handleRetry(): void {
    void query.refetch();
  }
  function handleLoadMore(): void {
    void query.fetchNextPage();
  }
  return (
    <>
      {query.isError ? (
        <InlineReadError error={query.error} onRetry={handleRetry} />
      ) : (
        <DataTable
          caption={t("assigneesTitle")}
          {...table}
          getRowId={(assignee) => `${assignee.type}:${assignee.id}`}
          onRowClick={handleRowClick}
          isLoading={query.isPending}
          emptyState={t.fixed("assigneesEmpty")}
        />
      )}
      {query.hasNextPage && (
        <Button variant="ghost" isLoading={query.isFetchingNextPage} onClick={handleLoadMore}>
          {i18n.fixed("orgAccess.loadMore")}
        </Button>
      )}
    </>
  );
}
