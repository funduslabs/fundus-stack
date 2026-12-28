/** Props of the cell of a `DataTable` that selects its row. */
export interface IDataTableRowCheckboxProps {
  /** The human-readable name of the row. */
  readonly label: string;
  /** Whether the row is selected. */
  readonly isSelected: boolean;
  /** Selects the row, or takes it out of the selection. */
  readonly onToggle: () => void;
}
