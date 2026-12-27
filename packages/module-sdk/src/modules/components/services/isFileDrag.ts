/**
 * Whether a drag carries files, and not a text or a link of the page.
 *
 * @param event The drag event.
 * @returns `true` if it carries files.
 */
export function isFileDrag(event: { readonly dataTransfer: DataTransfer | null }): boolean {
  return event.dataTransfer?.types.includes("Files") ?? false;
}
