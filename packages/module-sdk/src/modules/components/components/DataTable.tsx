import type { JSX } from "react";
import type { IDataTableProps } from "../interfaces/IDataTableProps.ts";
import { cn } from "../services/cn.ts";
import { rowSelection } from "../services/rowSelection.ts";
import { DataTableBody } from "./DataTableBody.tsx";
import { DataTableHeader } from "./DataTableHeader.tsx";
import { Table, TableCaption } from "./Table.tsx";

/**
 * A presentational data table. It renders whatever `rows` it gets: sorting,
 * filtering and pagination happen in the product (usually on the server).
 *
 * @param props See {@link IDataTableProps}.
 * @returns The table, with its caption, header and body.
 */
export function DataTable<TRow>(props: IDataTableProps<TRow>): JSX.Element {
  const { columns, rows, selectedRowIds, isLoading = false, className } = props;
  const isSelectable = selectedRowIds !== undefined;
  const hasActions = props.getRowActions !== undefined;
  const columnCount = columns.length + (isSelectable ? 1 : 0) + (hasActions ? 1 : 0);
  const selection = rowSelection(rows.map(props.getRowId), selectedRowIds, props.onSelectedRowIdsChange);
  return (
    <Table className={className} aria-busy={isLoading || undefined}>
      <TableCaption className={cn(!props.isCaptionShown && "sr-only")}>{props.caption}</TableCaption>
      <DataTableHeader {...props} selection={selection} />
      <DataTableBody {...props} columnCount={columnCount} selection={selection} />
    </Table>
  );
}
