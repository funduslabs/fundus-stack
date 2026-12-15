import { type ReactNode } from "react";

export interface IDataTableColumn<TRow> {
  id: string;
  header: ReactNode;
  cell: (row: TRow) => ReactNode;
  /** Shows a sort button in the header. Sorting itself is done by the product. */
  isSortable?: boolean;
  align?: "start" | "center" | "end";
  /** CSS width, e.g. `"8rem"` or `"30%"`. */
  width?: string;
  className?: string;
}
