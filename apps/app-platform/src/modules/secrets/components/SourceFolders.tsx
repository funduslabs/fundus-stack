import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretFolders } from "../hooks/useSecretFolders.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceFolderColumns } from "../hooks/useSourceFolderColumns.tsx";
import type { ISourceDetailProps } from "../interfaces/ISourceDetailProps.ts";
import { foldersOfSource } from "../services/foldersOfSource.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";

/**
 * The folders a secret source backs.
 *
 * @param props The source.
 * @returns The section.
 */
export function SourceFolders({ detail }: ISourceDetailProps): JSX.Element {
  const t = useSecretsText();
  const folders = useSecretFolders();
  const columns = useSourceFolderColumns();
  function handleRetry(): void {
    void folders.refetch();
  }
  return (
    <PageSection title={t("sourceFolders")} description={t("sourceFoldersDescription")}>
      {folders.isError ? (
        <LoadFailedAlert error={folders.error} onRetry={handleRetry} />
      ) : (
        <DataTable
          caption={t("sourceFolders")}
          columns={columns}
          rows={foldersOfSource(folders.data ?? [], detail.source.id)}
          getRowId={({ id }) => id}
          isLoading={folders.isPending}
          loadingRowCount={2}
          emptyState={t("sourceFoldersEmpty")}
        />
      )}
    </PageSection>
  );
}
