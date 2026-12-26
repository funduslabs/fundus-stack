import { Button, DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAssigneesListProps } from "../interfaces/IAssigneesListProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The assignees read so far, with a button that reads the next page.
 *
 * @param props The query, the assignees and the columns.
 * @returns The table, or the read error.
 */
export function AssigneesList({ query, assignees, columns }: IAssigneesListProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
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
          columns={columns}
          rows={assignees}
          getRowId={(assignee) => `${assignee.type}:${assignee.id}`}
          isLoading={query.isPending}
          emptyState={t("assigneesEmpty")}
        />
      )}
      {query.hasNextPage && (
        <Button variant="ghost" isLoading={query.isFetchingNextPage} onClick={handleLoadMore}>
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
    </>
  );
}
