/** Props of the placeholder rows of a `DataTable` while it loads. */
export interface IDataTableLoadingRowsProps {
  /** How many rows. */
  readonly rowCount: number;
  /** How many cells a row has, the checkbox included. */
  readonly columnCount: number;
  /** The first cell is a checkbox. */
  readonly isSelectable: boolean;
}
