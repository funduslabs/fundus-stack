import { Code, type IDataTableColumn, TableCellText } from "@fundusstack/module-sdk/components";
import { ModuleName } from "../components/ModuleName.tsx";
import { ModuleStateBadge } from "../components/ModuleStateBadge.tsx";
import type { IModuleRow } from "../interfaces/IModuleRow.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the administration of modules: the name (a link to the
 * page of a customer module), its slug, the URL of a customer module, its state and the version this page loaded, in
 * the order of `useCustomerServiceColumns`, whose table is on the same page.
 *
 * @returns The columns.
 */
export function useModuleColumns(): IDataTableColumn<IModuleRow>[] {
  const t = useRegistryText();
  return [
    {
      id: "name",
      header: t.fixed("columnName"),
      cell: (row) => <ModuleName row={row} />,
    },
    {
      id: "slug",
      skeleton: "code",
      header: t.fixed("columnSlug"),
      cell: (row) => <Code>{row.slug}</Code>,
    },
    {
      id: "url",
      header: t.fixed("columnUrl"),
      cell: (row) =>
        row.customerModule === undefined ? (
          "–"
        ) : (
          <TableCellText shouldTruncate title={row.customerModule.url} />
        ),
    },
    {
      id: "state",
      skeleton: "badge",
      header: t.fixed("columnStatus"),
      cell: (row) => <ModuleStateBadge state={row.state} />,
    },
    {
      id: "version",
      skeleton: "number",
      header: t.fixed("modulesColumnVersion"),
      cell: (row) => row.version ?? "–",
    },
  ];
}
