import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Puzzle } from "lucide-react";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { useModuleColumns } from "../hooks/useModuleColumns.tsx";
import { useCustomerModuleEditing } from "../hooks/useCustomerModuleEditing.ts";
import { useModuleRowActions } from "../hooks/useModuleRowActions.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModulesTableProps } from "../interfaces/IModulesTableProps.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";
import { EditCustomerModuleDialog } from "./EditCustomerModuleDialog.tsx";
import { RegistryLoadFailed } from "./RegistryLoadFailed.tsx";

/**
 * The modules of the administration in registration order, which decides
 * conflicts, with the state this page found for each; a row opens the page
 * of a customer module.
 *
 * @param props The rows once read, why they could not be, and what reads them again.
 * @returns The table, or why it could not be read.
 */
export function ModulesTable(props: IModulesTableProps): JSX.Element {
  const t = useRegistryText();
  const navigate = useNavigate();
  const columns = useModuleColumns();
  const { editing, edit, stopEditing } = useCustomerModuleEditing();
  const { getRowActions, confirmation, close } = useModuleRowActions(edit);
  if (props.error !== null)
    return (
      <RegistryLoadFailed title={t.fixed("modulesLoadFailed")} error={props.error} onRetry={props.onRetry} />
    );
  return (
    <>
      <DataTable
        caption={t("modulesList")}
        columns={columns}
        rows={props.rows ?? []}
        getRowId={(row) => row.slug}
        getRowLabel={(row) => row.name}
        getRowActions={getRowActions}
        getCanOpenRow={(row) => row.customerModule !== undefined}
        onRowClick={(row) => {
          if (row.customerModule !== undefined)
            void navigate({ to: customerModulePathOf(row.customerModule.id) });
        }}
        isLoading={props.rows === undefined}
        emptyState={
          <EmptyState
            icon={<Puzzle />}
            title={t.fixed("modulesEmpty")}
            description={t.fixed("modulesEmptyDescription")}
          />
        }
      />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
      {editing !== undefined && <EditCustomerModuleDialog module={editing} onClose={stopEditing} />}
    </>
  );
}
