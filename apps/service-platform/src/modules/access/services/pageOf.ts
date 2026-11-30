import { decodeCursor } from "../../../http/jsonApi/decodeCursor.ts";
import { encodeCursor } from "../../../http/jsonApi/encodeCursor.ts";
import type { IdPage } from "../interfaces/IdPage.ts";
import type { PageOfInput } from "../interfaces/PageOfInput.ts";

/**
 * Cuts one page from a list sorted by key: the items after the cursor's
 * key, at most `size`, with the cursor of the next page.
 */
export function pageOf<TItem>(input: PageOfInput<TItem>): IdPage<TItem> {
  const after = input.after === undefined ? undefined : String(decodeCursor(input.after, "page[after]")[0]);
  const rest = after === undefined ? input.items : input.items.filter((item) => input.keyOf(item) > after);
  const items = rest.slice(0, input.size);
  const last = items.at(-1);
  return {
    items,
    ...(rest.length > input.size && last !== undefined
      ? { nextCursor: encodeCursor([input.keyOf(last)]) }
      : {}),
  };
}
