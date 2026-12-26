import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import { SORTABLE_APPLICATION_COLUMNS } from "../constants/SORTABLE_APPLICATION_COLUMNS.ts";

/**
 * The sort the table asks for, if the platform can sort by its column.
 *
 * @param sort The sort the table asks for; `null` for none.
 * @returns The sort, or `null` for none.
 */
export function sortableApplicationSortOf(sort: IDataTableSort | null): IDataTableSort | null {
  if (sort === null) return null;
  return SORTABLE_APPLICATION_COLUMNS.some((columnId) => columnId === sort.columnId) ? sort : null;
}
