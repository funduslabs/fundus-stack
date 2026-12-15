import type { IDataTableSort } from "../interfaces/IDataTableSort.ts";

/**
 * The sort after a click on a column's header: ascending, then descending, then none.
 *
 * @param current The sort now.
 * @param columnId The column whose header was clicked.
 * @returns The new sort, or `null` for none.
 */
export function nextSort(
  current: IDataTableSort | null | undefined,
  columnId: string,
): IDataTableSort | null {
  if (current?.columnId !== columnId) return { columnId, direction: "asc" };
  return current.direction === "asc" ? { columnId, direction: "desc" } : null;
}
