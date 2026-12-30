import type { IDataTableProps } from "./IDataTableProps.ts";
import type { IRowSelection } from "./IRowSelection.ts";

/** Props of one row of a `DataTable`. */
export interface IDataTableRowProps<TRow> extends Pick<
  IDataTableProps<TRow>,
  | "columns"
  | "getRowId"
  | "getRowLabel"
  | "onRowClick"
  | "openRowId"
  | "getCanOpenRow"
  | "getRowActions"
  | "getRowClassName"
  | "getHasGapBelow"
  | "selectedRowIds"
> {
  /** The row. */
  readonly row: TRow;
  /** The selection of the table's rows. */
  readonly selection: IRowSelection;
}
