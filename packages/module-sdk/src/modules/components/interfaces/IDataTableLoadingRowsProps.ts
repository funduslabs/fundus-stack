import type { IDataTableColumn } from "./IDataTableColumn.ts";

/** Props of the placeholder rows of a `DataTable` while it loads. */
export interface IDataTableLoadingRowsProps<TRow> {
  /** The columns, whose cells the placeholders stand for. */
  readonly columns: readonly IDataTableColumn<TRow>[];
  /** How many rows. */
  readonly rowCount: number;
  /** The rows start with a checkbox. */
  readonly isSelectable: boolean;
  /** The rows end with a menu. */
  readonly hasActions: boolean;
}
