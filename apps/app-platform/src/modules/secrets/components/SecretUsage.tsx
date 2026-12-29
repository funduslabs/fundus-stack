import { DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useOpenPrincipal } from "../../../hooks/useOpenPrincipal.ts";
import { useBindingColumns } from "../hooks/useBindingColumns.tsx";
import { useSecretBindings } from "../hooks/useSecretBindings.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretBindingResource } from "../interfaces/ISecretBindingResource.ts";
import type { ISecretDetailProps } from "../interfaces/ISecretDetailProps.ts";
import { isResourceId } from "../services/isResourceId.ts";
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
  const openPrincipal = useOpenPrincipal();
  function handleRowClick({ relationships }: ISecretBindingResource): void {
    openPrincipal({ type: "service-accounts", id: relationships?.consumer?.data?.id ?? "" });
  }
  function handleRetry(): void {
    void bindings.refetch();
  }
  return (
    <PageSection title={t.fixed("usedByTitle")} description={t.fixed("usedByDescription")}>
      {bindings.isError ? (
        <LoadFailedAlert error={bindings.error} onRetry={handleRetry} />
      ) : (
        <DataTable
          caption={t("usedByTitle")}
          columns={columns}
          rows={bindings.data ?? []}
          getRowId={({ id }) => id}
          getCanOpenRow={getCanOpenRow}
          onRowClick={handleRowClick}
          isLoading={bindings.isPending}
          loadingRowCount={2}
          emptyState={t.fixed("usedByEmpty")}
        />
      )}
    </PageSection>
  );
}

/**
 * Whether a binding's service has a page: only the account of a customer service does, not a product.
 *
 * @param binding The binding.
 * @returns Whether its row opens a page.
 */
function getCanOpenRow({ relationships }: ISecretBindingResource): boolean {
  return isResourceId(relationships?.consumer?.data?.id ?? "");
}
