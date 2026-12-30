import { Fragment, type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableBodyProps } from "../interfaces/IDataTableBodyProps.ts";
import { DataTableGap } from "./DataTableGap.tsx";
import { DataTableLoadingRows } from "./DataTableLoadingRows.tsx";
import { DataTableRow } from "./DataTableRow.tsx";
import { TableBody, TableCell, TableRow } from "./Table.tsx";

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
  if (props.isLoading) {
    return (
      <DataTableLoadingRows
        columns={props.columns}
        rowCount={loadingRowCount}
        isSelectable={props.selectedRowIds !== undefined}
        hasActions={props.getRowActions !== undefined}
      />
    );
  }
  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell
            colSpan={columnCount}
            className="h-auto py-10 text-center text-fg-muted has-data-[size=compact]:py-6"
          >
            {props.emptyState ?? t.fixed("dataTable.empty")}
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }
  return (
    <TableBody>
      {rows.map((row, index) => (
        <Fragment key={props.getRowId(row)}>
          <DataTableRow {...props} row={row} />
          {index < rows.length - 1 && props.getHasGapBelow?.(row) && (
            <DataTableGap columnCount={columnCount} />
          )}
        </Fragment>
      ))}
    </TableBody>
  );
}
