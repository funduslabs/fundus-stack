import { isFileDrag } from "./isFileDrag.ts";

/**
 * Keeps the browser from opening a dropped file in place of the page.
 *
 * @param event The `dragover` or `drop` event.
 */
export function keepPageOnFileDrop(event: DragEvent): void {
  if (isFileDrag(event)) event.preventDefault();
}
