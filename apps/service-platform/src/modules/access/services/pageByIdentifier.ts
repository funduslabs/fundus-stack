import { pageRowsInMemory, type ListPage, type PageQuery } from "@fundusstack/server";
import { readListPage } from "../../../services/serverReaders.ts";

/**
 * One page, by the cursor pagination profile, of a list that SpiceDB
 * returns as a whole: sorted by the identifier of its items, which is also
 * the cursor.
 */
export function pageByIdentifier<TItem>(input: {
  readonly items: readonly TItem[];
  readonly idOf: (item: TItem) => string;
  readonly query: PageQuery;
}): Promise<ListPage<TItem>> {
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
