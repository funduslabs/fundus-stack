import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableProps } from "../interfaces/IDataTableProps.ts";
import { cn } from "../services/cn.ts";
import { rowSelection } from "../services/rowSelection.ts";
import { Checkbox } from "./Checkbox.tsx";
import { DataTableBody } from "./DataTableBody.tsx";
import { DataTableColumnHead } from "./DataTableColumnHead.tsx";
import { Table, TableCaption, TableHead, TableHeader, TableRow } from "./Table.tsx";

/**
 * A presentational data table. It renders whatever `rows` it gets: sorting,
 * filtering and pagination happen in the product (usually on the server).
 *
 * @param props See {@link IDataTableProps}.
 * @returns The table, with its caption, header and body.
 */
export function DataTable<TRow>(props: IDataTableProps<TRow>): JSX.Element {
  const { columns, rows, sort, onSortChange, selectedRowIds, isLoading = false, className } = props;
  const t = useUiTranslation();
  const isSelectable = selectedRowIds !== undefined;
  const selection = rowSelection(rows.map(props.getRowId), selectedRowIds, props.onSelectedRowIdsChange);
  const { selectedCount, isAllSelected } = selection;
  function handleSelectAllChange(): void {
    selection.toggleAll();
  }
  return (
    <Table className={className} aria-busy={isLoading || undefined}>
      <TableCaption className={cn(!props.isCaptionShown && "sr-only")}>{props.caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {isSelectable && (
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
            <DataTableColumnHead key={column.id} column={column} sort={sort} onSortChange={onSortChange} />
          ))}
        </TableRow>
      </TableHeader>
      <DataTableBody {...props} columnCount={columns.length + (isSelectable ? 1 : 0)} selection={selection} />
    </Table>
  );
}
