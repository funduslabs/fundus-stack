import { DataTable } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import type { IAccessTableProps } from "../interfaces/IAccessTableProps.ts";
import type { IAccessRow } from "../interfaces/IAccessRow.ts";
import { useAccessColumns } from "../hooks/useAccessColumns.tsx";
import { useRemoveAccess } from "../hooks/useRemoveAccess.ts";
import { useRemoveAction } from "../hooks/useRemoveAction.tsx";
import { useAccessText } from "../hooks/useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

/**
 * The roles or permissions a subject holds directly, or why they could not be read.
 *
 * @param props The kind, the subject, its rows and whether the user may take them back.
 * @returns The table, or the read error.
 */
export function AccessList({
  kind,
  subject,
  subjectName,
  access,
  canManage,
}: IAccessTableProps): JSX.Element {
  const t = useAccessText();
  const navigate = useNavigate();
  const columns = useAccessColumns({ kind, subject });
  const removal = useRemoveAccess({ kind, subject, rows: access.rows });
  const getRowActions = useRemoveAction(canManage ? removal : undefined);
  function handleRetry(): void {
    access.retry();
  }
  function handleRowClick(row: IAccessRow): void {
    void navigate({ to: `/organization/${kind}/${encodeURIComponent(row.id)}` });
  }
  if (access.error !== null) return <InlineReadError error={access.error} onRetry={handleRetry} />;
  return (
    <DataTable
      caption={t(ACCESS_KIND_TEXTS[kind].title)}
      columns={columns}
      rows={access.rows}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.name}
      onRowClick={handleRowClick}
      getRowActions={getRowActions}
      isLoading={access.isLoading}
      emptyState={t(ACCESS_KIND_TEXTS[kind].empty, { name: subjectName })}
    />
  );
}
