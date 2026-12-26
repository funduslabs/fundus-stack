import { Alert, Button, DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Puzzle } from "lucide-react";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useModuleColumns } from "../hooks/useModuleColumns.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModulesTableProps } from "../interfaces/IModulesTableProps.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";

/**
 * Every module of the organization in registration order, which decides
 * conflicts, with the state this page found for it; the name of a customer
 * module is a link to its page.
 *
 * @param props The rows once read, why they could not be, and what reads them again.
 * @returns The table, or why it could not be read.
 */
export function ModulesTable(props: IModulesTableProps): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const navigate = useNavigate();
  const columns = useModuleColumns();
  if (props.error !== null) {
    const retry = (
      <Button size="sm" onClick={props.onRetry}>
        {t("retry")}
      </Button>
    );
    return (
      <Alert tone="danger" title={t("modulesLoadFailed")} actions={retry}>
        {errorText(i18n, props.error)}
      </Alert>
    );
  }
  return (
    <DataTable
      caption={t("modulesList")}
      columns={columns}
      rows={props.rows ?? []}
      getRowId={(row) => row.slug}
      getRowLabel={(row) => row.name}
      onRowClick={(row) => {
        if (row.customerModule !== undefined)
          void navigate({ to: customerModulePathOf(row.customerModule.id) });
      }}
      isLoading={props.rows === undefined}
      emptyState={
        <EmptyState icon={<Puzzle />} title={t("modulesEmpty")} description={t("modulesEmptyDescription")} />
      }
    />
  );
}
