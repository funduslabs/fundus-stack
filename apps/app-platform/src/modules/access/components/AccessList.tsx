import { DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import type { IAccessListProps } from "../interfaces/IAccessListProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

/**
 * The roles or permissions a subject holds directly, or why they could not be read.
 *
 * @param props The kind, the subject's name, the rows and the columns.
 * @returns The table, or the read error.
 */
export function AccessList({ kind, subjectName, access, columns }: IAccessListProps): JSX.Element {
  const t = useAccessText();
  function handleRetry(): void {
    access.retry();
  }
  if (access.error !== null) return <InlineReadError error={access.error} onRetry={handleRetry} />;
  return (
    <DataTable
      caption={t(ACCESS_KIND_TEXTS[kind].title)}
      columns={columns}
      rows={access.rows}
      getRowId={(row) => row.id}
      isLoading={access.isLoading}
      emptyState={t(ACCESS_KIND_TEXTS[kind].empty, { name: subjectName })}
    />
  );
}
