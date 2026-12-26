import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableLoadingRowsProps } from "../interfaces/IDataTableLoadingRowsProps.ts";
import type { IDataTableBodyProps } from "../interfaces/IDataTableBodyProps.ts";
import { cn } from "../services/cn.ts";
import { DataTableRow } from "./DataTableRow.tsx";
import { Skeleton } from "./Skeleton.tsx";
import { TableBody, TableCell, TableRow } from "./Table.tsx";

/** Placeholder rows of a `DataTable` while it loads. */
function DataTableLoadingRows({
  rowCount,
  columnCount,
  isSelectable,
}: IDataTableLoadingRowsProps): JSX.Element {
  return (
    <TableBody>
      {Array.from({ length: rowCount }, (_, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- placeholder rows have no identity
        <TableRow key={index}>
          {Array.from({ length: columnCount }, (_cell, cellIndex) => (
            // oxlint-disable-next-line react/no-array-index-key -- placeholder cells have no identity
            <TableCell key={cellIndex}>
              <Skeleton className={cn("h-4", cellIndex === 0 && isSelectable ? "w-4" : "w-3/4")} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
}

/**
 * The body of a `DataTable`: placeholder rows while it loads, a note when
 * there are no rows, else the rows.
 *
 * @param props See {@link IDataTableBodyProps}.
 * @returns The table body.
 */
export function DataTableBody<TRow>(props: IDataTableBodyProps<TRow>): JSX.Element {
  const { rows, columnCount, loadingRowCount = 5 } = props;
  const t = useUiTranslation();
  const isSelectable = props.selectedRowIds !== undefined;
  if (props.isLoading) {
    return (
      <DataTableLoadingRows
        rowCount={loadingRowCount}
        columnCount={columnCount}
        isSelectable={isSelectable}
      />
    );
  }
  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={columnCount} className="h-auto py-10 text-center text-fg-muted">
            {props.emptyState ?? t("dataTable.empty")}
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }
  return (
    <TableBody>
      {rows.map((row) => (
        <DataTableRow key={props.getRowId(row)} {...props} row={row} />
      ))}
    </TableBody>
  );
}
