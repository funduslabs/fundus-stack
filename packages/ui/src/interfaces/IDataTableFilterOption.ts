/** One value a `DataTableFilter` can filter by. */
export interface IDataTableFilterOption {
  /** Identifies the value; what `onValueChange` receives. */
  readonly value: string;
  /** The text shown for the value. */
  readonly label: string;
}
