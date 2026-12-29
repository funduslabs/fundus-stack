import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableHeaderProps } from "../interfaces/IDataTableHeaderProps.ts";
import { Checkbox } from "./Checkbox.tsx";
import { DataTableColumnHead } from "./DataTableColumnHead.tsx";
import { TableHead, TableHeader, TableRow } from "./Table.tsx";

/**
 * The header of a `DataTable`: the checkbox that selects all rows and the
 * head of every column.
 *
 * @param props See {@link IDataTableHeaderProps}.
 * @returns The header.
 */
export function DataTableHeader<TRow>(props: IDataTableHeaderProps<TRow>): JSX.Element {
  const { columns, rows, sort, onSortChange, selection } = props;
  const t = useUiTranslation();
  const { selectedCount, isAllSelected } = selection;
  function handleSelectAllChange(): void {
    selection.toggleAll();
  }
  return (
    <TableHeader>
      <TableRow>
        {props.selectedRowIds !== undefined && (
          <TableHead className="w-12 pr-0">
            <Checkbox
              aria-label={t("dataTable.selectAll")}
              checked={isAllSelected ? true : selectedCount > 0 ? "indeterminate" : false}
              onCheckedChange={handleSelectAllChange}
              disabled={rows.length === 0}
            />
          </TableHead>
        )}
        {columns.map((column) => (
          <DataTableColumnHead key={column.id} {...{ column, sort, onSortChange }} />
        ))}
        {props.getRowActions !== undefined && (
          <TableHead className="w-12 pl-0">
            <span className="sr-only">{t.fixed("dataTable.actions")}</span>
          </TableHead>
        )}
      </TableRow>
    </TableHeader>
  );
}
