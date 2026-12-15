import { type ReactNode } from "react";

export interface IDataTableColumn<TRow> {
  readonly id: string;
  readonly header: ReactNode;
  readonly cell: (row: TRow) => ReactNode;
  /** Shows a sort button in the header. Sorting itself is done by the product. */
  readonly isSortable?: boolean;
  readonly align?: "start" | "center" | "end";
  /** CSS width, e.g. `"8rem"` or `"30%"`. */
  readonly width?: string;
  readonly className?: string;
}
