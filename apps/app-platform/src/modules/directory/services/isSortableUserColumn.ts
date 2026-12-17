import { SORTABLE_USER_COLUMNS } from "../constants/SORTABLE_USER_COLUMNS.ts";

/**
 * Whether the platform sorts users by a column.
 *
 * @param columnId The id of the column.
 * @returns `true` for the name, the email address and the last sign-in.
 */
export function isSortableUserColumn(columnId: string): boolean {
  return SORTABLE_USER_COLUMNS.some((column) => column === columnId);
}
