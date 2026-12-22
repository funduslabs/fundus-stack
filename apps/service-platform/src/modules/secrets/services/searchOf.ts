/**
 * The text of `filter[search]`, whose commas belong to the text.
 *
 * @param filters - The parsed filters.
 * @returns The text, if the request has one.
 */
export function searchOf(filters: Readonly<Record<string, readonly string[]>>): string | undefined {
  return filters["search"]?.join(",");
}
