import { type ReactNode } from "react";
import type { ISkeletonShape } from "./ISkeletonShape.ts";

/** One column of a `DataTable`: its header and how to render a cell of it. */
export interface IDataTableColumn<TRow> {
  /** Identifies the column, e.g. in `sort.columnId`. */
  readonly id: string;
  /** The content of the header cell. */
  readonly header: ReactNode;
  /** Renders the cell of this column for a row. */
  readonly cell: (row: TRow) => ReactNode;
  /** Shows a sort button in the header. Sorting itself is done by the product. */
  readonly isSortable?: boolean;
  /** How the cells align their content; `start` by default. */
  readonly align?: "start" | "center" | "end";
  /** CSS width, e.g. `"8rem"` or `"30%"`. */
  readonly width?: string;
  /** Classes of the column's cells in the body. */
  readonly className?: string;
  /** What the cells look like, for the placeholders while the table loads; `text` by default. */
  readonly skeleton?: ISkeletonShape;
}
