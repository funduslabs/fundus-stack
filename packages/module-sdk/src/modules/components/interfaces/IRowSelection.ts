/** The selection of the rows of a `DataTable`. */
export interface IRowSelection {
  /** How many of the shown rows are selected. */
  readonly selectedCount: number;
  /** Every shown row is selected. */
  readonly isAllSelected: boolean;
  /** Selects every shown row, or none once all are selected. */
  readonly toggleAll: () => void;
  /** Selects or deselects one row. */
  readonly toggleRow: (id: string) => void;
}
