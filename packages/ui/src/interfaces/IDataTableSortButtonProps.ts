import type { ReactNode } from "react";
import type { ISortDirection } from "./ISortDirection.ts";

/** Props of the button in the header of a sortable column of a `DataTable`. */
export interface IDataTableSortButtonProps {
  /** The header of the column. */
  readonly header: ReactNode;
  /** How the table is sorted by this column, if it is. */
  readonly sorted: ISortDirection | undefined;
  /** The user clicked the header. */
  readonly onClick: () => void;
}
