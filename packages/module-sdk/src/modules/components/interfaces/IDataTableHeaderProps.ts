import type { IDataTableProps } from "./IDataTableProps.ts";
import type { IRowSelection } from "./IRowSelection.ts";

/** Props of the header of a `DataTable`. */
export interface IDataTableHeaderProps<TRow> extends IDataTableProps<TRow> {
  /** The selection of the rows. */
  readonly selection: IRowSelection;
}
