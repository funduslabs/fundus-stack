import { Code, type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { ModuleStateBadge } from "../components/ModuleStateBadge.tsx";
import type { IModuleRow } from "../interfaces/IModuleRow.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the administration of modules: the name (a link to the
 * page of a customer module), where the module comes from, its slug, the
 * version this page loaded and its state.
 *
 * @returns The columns.
 */
export function useModuleColumns(): IDataTableColumn<IModuleRow>[] {
  const t = useRegistryText();
  return [
    {
      id: "name",
      header: t.fixed("columnName"),
      cell: (row) =>
        row.customerModule === undefined ? (
          <TableCellText title={row.name} />
        ) : (
          <Link asChild>
            <RouterLink to={customerModulePathOf(row.customerModule.id)}>{row.name}</RouterLink>
          </Link>
        ),
    },
    {
      id: "source",
      header: t.fixed("modulesColumnSource"),
      cell: (row) => t.fixed(row.source === "tenant" ? "modulesSourceCustomer" : "modulesSourceInstallation"),
    },
    { id: "slug", header: t.fixed("columnSlug"), cell: (row) => <Code>{row.slug}</Code> },
    { id: "version", header: t.fixed("modulesColumnVersion"), cell: (row) => row.version ?? "–" },
    { id: "state", header: t.fixed("columnStatus"), cell: (row) => <ModuleStateBadge state={row.state} /> },
  ];
}
