import type { IPageRowsInMemoryArgs } from "../interfaces/IPageRowsInMemoryArgs.ts";

/**
 * Answers a `readListPage` request from rows already in memory (short
 * lists such as the products of the installation): sorts them by the
 * requested fields, keeps those after the cursor and returns at most
 * `limit`. Values are compared as text, so timestamps must be ISO 8601.
 *
 * @param input - The rows, the sort fields, the cursor values and the limit.
 * @returns The rows of the page, in sort order.
 */
export function pageRowsInMemory<TRow>(input: IPageRowsInMemoryArgs<TRow>): TRow[] {
  const { request, valueOf } = input;
  const compare = (left: TRow, right: TRow): number => {
    for (const field of request.sort) {
      const a = valueOf(left, field.field);
      const b = valueOf(right, field.field);
      if (a !== b) return (a < b ? -1 : 1) * (field.direction === "ascending" ? 1 : -1);
    }
    return 0;
  };
  const cursor = request.cursor;
  const afterCursor = (row: TRow): boolean => {
    if (cursor === undefined) return true;
    for (const [index, field] of request.sort.entries()) {
      const value = valueOf(row, field.field);
      const bound = cursor[index] ?? "";
      if (value !== bound) return value > bound === (field.direction === "ascending");
    }
    return false;
  };
  return input.rows.filter(afterCursor).toSorted(compare).slice(0, request.limit);
}
