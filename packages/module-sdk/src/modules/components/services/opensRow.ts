import type { MouseEvent } from "react";

/**
 * Whether a click on a row of a `DataTable` opens it: clicks on a control
 * inside the row, in a menu or dialog the row opened, or that end a text
 * selection, do not.
 *
 * @param event The click.
 * @returns Whether to open the row.
 */
export function opensRow(event: MouseEvent<HTMLTableRowElement>): boolean {
  if (!(event.target instanceof Element)) return true;
  // React passes clicks in a portal, such as an open menu, on to the row.
  if (!event.currentTarget.contains(event.target)) return false;
  if (event.target.closest("a, button, input, select, textarea, label")) return false;
  return !window.getSelection()?.toString();
}
