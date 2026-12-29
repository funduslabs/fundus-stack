import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Vault } from "lucide-react";
import type { JSX } from "react";
import { useSecretSources } from "../hooks/useSecretSources.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceColumns } from "../hooks/useSourceColumns.tsx";
import type { ISecretSourceResource } from "../interfaces/ISecretSourceResource.ts";
import { sourcePathOf } from "../services/sourcePathOf.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";

/**
 * The secret sources, each row a way to its page.
 *
 * @returns The table, or why it could not be read.
 */
export function SourcesTable(): JSX.Element {
  const t = useSecretsText();
  const navigate = useNavigate();
  const sources = useSecretSources();
  const columns = useSourceColumns();
  function handleRetry(): void {
    void sources.refetch();
  }
  function handleRowClick({ id }: ISecretSourceResource): void {
    void navigate({ to: sourcePathOf(id) });
  }
  if (sources.isError) return <LoadFailedAlert error={sources.error} onRetry={handleRetry} />;
  return (
    <DataTable
      caption={t("sourcesTitle")}
      columns={columns}
      rows={sources.data ?? []}
      getRowId={({ id }) => id}
      getRowLabel={({ id, attributes }) => attributes.name ?? id}
      onRowClick={handleRowClick}
      isLoading={sources.isPending}
      loadingRowCount={3}
      emptyState={
        <EmptyState
          icon={<Vault />}
          title={t.fixed("sourcesEmpty")}
          description={t.fixed("sourcesEmptyDescription")}
        />
      }
    />
  );
}
