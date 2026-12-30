import { DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { ICredentialTableProps } from "../interfaces/ICredentialTableProps.ts";

/**
 * The credentials of one kind as a table, with a menu per row when the viewer may act.
 *
 * @param props The credentials, the columns, how to show a row and its menu.
 * @returns The table.
 */
export function CredentialTable<TAttributes>({
  title,
  columns,
  skeletons,
  items,
  getCells,
  getRowLabel,
  getRowActions,
  isLoading,
}: ICredentialTableProps<TAttributes>): JSX.Element {
  return (
    <DataTable
      caption={title}
      columns={columns.map((header, index) => ({
        id: header,
        header,
        skeleton: skeletons?.[index] ?? "text",
        className: index === 0 ? "font-medium" : "text-fg-muted",
        cell: (item: IResourceObject<TAttributes>) => getCells(item)[index],
      }))}
      rows={items}
      getRowId={(item) => item.id}
      getRowLabel={getRowLabel}
      getRowActions={getRowActions}
      isLoading={isLoading}
      loadingRowCount={2}
    />
  );
}
