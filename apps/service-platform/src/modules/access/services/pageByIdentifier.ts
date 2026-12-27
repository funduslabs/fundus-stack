import type { IResult } from "@fundusstack/platform-sdk/core";
import {
  pageRowsInMemory,
  readListPage,
  type IListPage,
  type IPageQuery,
  type IRequestError,
} from "@fundusstack/server-sdk/http";

/**
 * One page, by the cursor pagination profile, of a list that SpiceDB
 * returns as a whole: sorted by the identifier of its items, which is also
 * the cursor.
 *
 * @param input - The items, how to name one, and the query with the page parameters.
 * @returns The page, or the `400` of invalid page parameters.
 */
export function pageByIdentifier<TItem>(input: {
  readonly items: readonly TItem[];
  readonly idOf: (item: TItem) => string;
  readonly query: IPageQuery;
}): Promise<IResult<IListPage<TItem>, IRequestError>> {
  const valueOf = (item: TItem): string => input.idOf(item);
  return readListPage<TItem>({
    query: input.query,
    sortable: [],
    defaultSort: [],
    timestampFields: [],
    readRows: async (request) => pageRowsInMemory({ rows: input.items, request, valueOf }),
    valueOf,
  });
}
