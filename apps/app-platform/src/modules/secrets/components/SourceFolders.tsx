import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretFolders } from "../hooks/useSecretFolders.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceFolderColumns } from "../hooks/useSourceFolderColumns.tsx";
import type { IFolderResource } from "../interfaces/IFolderResource.ts";
import type { ISourceDetailProps } from "../interfaces/ISourceDetailProps.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";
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
  const navigate = useNavigate();
  function handleRowClick({ attributes }: IFolderResource): void {
    void navigate({ to: SECRETS_PATH, search: folderSearchOf(attributes.path ?? "/") });
  }
  function handleRetry(): void {
    void folders.refetch();
  }
  return (
    <PageSection title={t.fixed("sourceFolders")} description={t.fixed("sourceFoldersDescription")}>
      {folders.isError ? (
        <LoadFailedAlert error={folders.error} onRetry={handleRetry} />
      ) : (
        <DataTable
          caption={t("sourceFolders")}
          columns={columns}
          rows={foldersOfSource(folders.data ?? [], detail.source.id)}
          getRowId={({ id }) => id}
          onRowClick={handleRowClick}
          isLoading={folders.isPending}
          loadingRowCount={2}
          emptyState={t.fixed("sourceFoldersEmpty")}
        />
      )}
    </PageSection>
  );
}
