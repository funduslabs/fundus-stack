/** The form a row's menu opens. */
export interface IRowEditing<TRow, TCurrent> {
  /** What the open form changes, as last read. */
  readonly editing: TCurrent | undefined;
  /** Reads the row and opens its form. */
  readonly edit: (row: TRow) => void;
  /** Closes the form. */
  readonly stopEditing: () => void;
}
