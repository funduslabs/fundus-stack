import { DataTable } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretColumns } from "../hooks/useSecretColumns.tsx";
import type { ISecretRow } from "../interfaces/ISecretRow.ts";
import type { ISecretTableProps } from "../interfaces/ISecretTableProps.ts";
import { rowSearchOf } from "../services/rowSearchOf.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { LoadMoreButton } from "./LoadMoreButton.tsx";

/**
 * Folders, then secrets, each row a way to it, with a button for more
 * secrets. When the secrets cannot be read, the folders stay.
 *
 * @param props The folders, the secrets and what an empty table shows.
 * @returns The table.
 */
export function SecretTable(props: ISecretTableProps): JSX.Element {
  const { caption, folders, secrets, isPathShown = false, emptyState } = props;
  const navigate = useNavigate();
  const columns = useSecretColumns(isPathShown);
  const rows = [
    ...folders,
    ...secrets.rows.filter((row) => row.kind === "folder"),
    ...secrets.rows.filter((row) => row.kind === "secret"),
  ];
  function handleRowClick(row: ISecretRow): void {
    const search = rowSearchOf(row);
    if (search !== undefined) void navigate({ to: SECRETS_PATH, search });
  }
  return (
    <div className="flex flex-col gap-4">
      {secrets.error !== null && <LoadFailedAlert error={secrets.error} onRetry={secrets.refetch} />}
      {(secrets.error === null || rows.length > 0) && (
        <DataTable
          caption={caption}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.name}
          getCanOpenRow={(row) => rowSearchOf(row) !== undefined}
          onRowClick={handleRowClick}
          isLoading={secrets.isPending}
          emptyState={emptyState}
        />
      )}
      <LoadMoreButton query={secrets} onLoadMore={secrets.fetchNextPage} />
    </div>
  );
}
