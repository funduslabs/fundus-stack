/**
 * The query parameters of a page of a list.
 *
 * @param after The cursor of the page; none for the first one.
 * @returns `page[after]`, or nothing.
 */
export function afterCursor(after: string | undefined): { readonly "page[after]"?: string } {
  return after === undefined ? {} : { "page[after]": after };
}
