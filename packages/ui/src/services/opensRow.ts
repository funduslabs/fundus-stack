import type { MouseEvent } from "react";

/**
 * Whether a click on a row of a `DataTable` opens it: clicks on a control
 * inside the row, or that end a text selection, do not.
 *
 * @param event The click.
 * @returns Whether to open the row.
 */
export function opensRow(event: MouseEvent<HTMLTableRowElement>): boolean {
  if (!(event.target instanceof Element)) return true;
  if (event.target.closest("a, button, input, select, textarea, label")) return false;
  return !window.getSelection()?.toString();
}
