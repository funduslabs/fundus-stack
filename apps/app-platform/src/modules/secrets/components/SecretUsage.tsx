import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useBindingColumns } from "../hooks/useBindingColumns.tsx";
import { useSecretBindings } from "../hooks/useSecretBindings.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretDetailProps } from "../interfaces/ISecretDetailProps.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";

/**
 * "Used by": the services a secret is bound to, and for what.
 *
 * @param props The secret.
 * @returns The section.
 */
export function SecretUsage({ detail }: ISecretDetailProps): JSX.Element {
  const t = useSecretsText();
  const bindings = useSecretBindings(detail.reference);
  const columns = useBindingColumns();
  function handleRetry(): void {
    void bindings.refetch();
  }
  return (
    <PageSection title={t("usedByTitle")} description={t("usedByDescription")}>
      {bindings.isError ? (
        <LoadFailedAlert error={bindings.error} onRetry={handleRetry} />
      ) : (
        <DataTable
          caption={t("usedByTitle")}
          columns={columns}
          rows={bindings.data ?? []}
          getRowId={({ id }) => id}
          isLoading={bindings.isPending}
          loadingRowCount={2}
          emptyState={t("usedByEmpty")}
        />
      )}
    </PageSection>
  );
}
