import type { IRowSelection } from "../interfaces/IRowSelection.ts";

/**
 * The selection of the rows of a `DataTable`, and the ways to change it.
 *
 * @param rowIds The ids of the shown rows.
 * @param selectedRowIds The ids that are selected; rows of other pages may be among them.
 * @param onChange Called with the new set of selected ids.
 * @returns The state of the selection.
 */
export function rowSelection(
  rowIds: readonly string[],
  selectedRowIds: ReadonlySet<string> | undefined,
  onChange: ((ids: Set<string>) => void) | undefined,
): IRowSelection {
  const selectedCount = rowIds.filter((id) => selectedRowIds?.has(id)).length;
  const isAllSelected = rowIds.length > 0 && selectedCount === rowIds.length;
  function toggleAll(): void {
    const next = new Set(selectedRowIds);
    for (const id of rowIds) {
      if (isAllSelected) next.delete(id);
      else next.add(id);
    }
    onChange?.(next);
  }
  function toggleRow(id: string): void {
    const next = new Set(selectedRowIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange?.(next);
  }
  return { selectedCount, isAllSelected, toggleAll, toggleRow };
}
