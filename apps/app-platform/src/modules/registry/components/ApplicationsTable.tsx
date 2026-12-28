import { useApplications } from "@fundusstack/platform-sdk/react";
import { Card, DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { ApplicationsEmpty } from "./ApplicationsEmpty.tsx";
import { ApplicationsLoadFailed } from "./ApplicationsLoadFailed.tsx";
import { ApplicationsMore } from "./ApplicationsMore.tsx";
import { ApplicationsToolbar } from "./ApplicationsToolbar.tsx";
import { useApplicationColumns } from "../hooks/useApplicationColumns.tsx";
import { useApplicationRowActions } from "../hooks/useApplicationRowActions.tsx";
import { useApplicationFilters } from "../hooks/useApplicationFilters.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The applications, filtered by status and name, sorted by the platform and
 * read page by page, with the question before a block or unblock.
 *
 * @returns The table with its toolbar.
 */
export function ApplicationsTable(): JSX.Element {
  const t = useRegistryText();
  const filters = useApplicationFilters();
  const applications = useApplications(filters.list.input);
  const { getRowActions, confirmation, close } = useApplicationRowActions();
  const columns = useApplicationColumns();
  // Without any page; a failed further page keeps the rows it has (below).
  if (applications.isError && applications.data === undefined)
    return <ApplicationsLoadFailed onRetry={() => void applications.refetch()} />;
  return (
    <>
      <ApplicationsToolbar
        search={filters.search}
        onSearchChange={filters.setSearch}
        statuses={filters.statuses}
        onStatusesChange={filters.setStatuses}
      />
      <Card>
        <DataTable
          caption={t("applicationsCaption")}
          columns={columns}
          rows={applications.data?.pages.flatMap((page) => page.items) ?? []}
          getRowId={(application) => application.id}
          getRowLabel={(application) => application.clientName ?? application.id}
          getRowActions={getRowActions}
          sort={filters.sort}
          onSortChange={filters.setSort}
          isLoading={applications.isPending}
          emptyState={<ApplicationsEmpty isFiltered={filters.list.isFiltered} />}
        />
      </Card>
      <ApplicationsMore {...applications} onFetchNextPage={() => void applications.fetchNextPage()} />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
