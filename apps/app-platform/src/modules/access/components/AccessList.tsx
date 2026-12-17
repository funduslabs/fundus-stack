import { DataTable } from "@fundusstack/ui";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAccessListProps } from "../interfaces/IAccessListProps.ts";

/**
 * The roles or permissions a subject holds directly, or why they could not be read.
 *
 * @param props The kind, the subject's name, the rows and the columns.
 * @returns The table, or the read error.
 */
export function AccessList({ kind, subjectName, access, columns }: IAccessListProps): JSX.Element {
  const { i18n } = useHost();
  function handleRetry(): void {
    access.retry();
  }
  if (access.error !== null) return <InlineReadError error={access.error} onRetry={handleRetry} />;
  return (
    <DataTable
      caption={i18n.t(`orgAccess.grants.${kind}Title`)}
      columns={columns}
      rows={access.rows}
      getRowId={(row) => row.id}
      isLoading={access.isLoading}
      emptyState={i18n.t(`orgAccess.grants.${kind}Empty`, { name: subjectName })}
    />
  );
}
