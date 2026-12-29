import type { IDataTableProps } from "../interfaces/IDataTableProps.ts";

/**
 * Whether a click on a row of a `DataTable` leads somewhere.
 *
 * @param props What opens the table's rows, and which of them.
 * @param row The row.
 * @returns Whether the row is clickable.
 */
export function canOpenRow<TRow>(
  props: Pick<IDataTableProps<TRow>, "onRowClick" | "getCanOpenRow">,
  row: TRow,
): boolean {
  return props.onRowClick !== undefined && (props.getCanOpenRow?.(row) ?? true);
}
