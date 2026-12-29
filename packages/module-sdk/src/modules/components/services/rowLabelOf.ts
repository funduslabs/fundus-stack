import type { IDataTableProps } from "../interfaces/IDataTableProps.ts";

/**
 * The human-readable name of a row of a `DataTable`, for its controls.
 *
 * @param props What names and identifies the table's rows.
 * @param row The row.
 * @returns The name, or the id without one.
 */
export function rowLabelOf<TRow>(
  props: Pick<IDataTableProps<TRow>, "getRowId" | "getRowLabel">,
  row: TRow,
): string {
  return props.getRowLabel?.(row) ?? props.getRowId(row);
}
