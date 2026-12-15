import type { IDataTableProps } from "./IDataTableProps.ts";
import type { IRowSelection } from "./IRowSelection.ts";

/** Props of the body of a `DataTable`. */
export interface IDataTableBodyProps<TRow> extends IDataTableProps<TRow> {
  /** How many cells a row has, the checkbox included. */
  readonly columnCount: number;
  /** The selection of the rows. */
  readonly selection: IRowSelection;
}
