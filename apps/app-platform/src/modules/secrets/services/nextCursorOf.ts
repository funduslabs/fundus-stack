/**
 * The cursor of the next page of a list.
 *
 * @param next `links.next` of the answer.
 * @returns The value of `page[after]`; `undefined` on the last page.
 */
export function nextCursorOf(next: string | null | undefined): string | undefined {
  if (next === null || next === undefined) return undefined;
  return new URL(next, globalThis.location.origin).searchParams.get("page[after]") ?? undefined;
}
