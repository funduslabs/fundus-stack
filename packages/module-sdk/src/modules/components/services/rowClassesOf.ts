import type { IDataTableRowProps } from "../interfaces/IDataTableRowProps.ts";
import { canOpenRow } from "./canOpenRow.ts";
import { cn } from "./cn.ts";

/**
 * The classes of a row of a `DataTable`: its own, how it reacts to the mouse, that
 * its menu or its details are open and that a gap follows instead of a line.
 *
 * @param props The props of the row.
 * @param isMenuOpen Whether a menu of the row is open.
 * @returns The classes.
 */
export function rowClassesOf<TRow>(props: IDataTableRowProps<TRow>, isMenuOpen: boolean): string {
  const { row } = props;
  return cn(
    props.getRowClassName?.(row),
    canOpenRow(props, row) && "cursor-pointer hover:bg-hover",
    isMenuOpen && "bg-hover",
    props.openRowId === props.getRowId(row) && "bg-accent-subtle hover:bg-accent-subtle",
    props.getHasGapBelow?.(row) && "border-b-0",
  );
}
