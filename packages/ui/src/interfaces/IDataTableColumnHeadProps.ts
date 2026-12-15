import type { IDataTableColumn } from "./IDataTableColumn.ts";
import type { IDataTableProps } from "./IDataTableProps.ts";

/** Props of the header cell of a column of a `DataTable`. */
export interface IDataTableColumnHeadProps<TRow> extends Pick<
  IDataTableProps<TRow>,
  "sort" | "onSortChange"
> {
  /** The column. */
  readonly column: IDataTableColumn<TRow>;
}
