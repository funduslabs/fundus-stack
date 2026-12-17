import type { IRowOpener } from "../interfaces/IRowOpener.ts";

/**
 * Where focus goes back to: the button, else the first button of its card
 * or row, else the page's `[data-return-focus]` control.
 *
 * @param opener The button that opened the dialog and its card or row.
 * @returns The element, or `null` when there is none.
 */
export function returnFocusTargetOf(opener: IRowOpener): HTMLElement | null {
  if (opener.element.isConnected) return opener.element;
  if (opener.container?.isConnected === true) return opener.container.querySelector<HTMLElement>("button");
  return document.querySelector<HTMLElement>("[data-return-focus]");
}
