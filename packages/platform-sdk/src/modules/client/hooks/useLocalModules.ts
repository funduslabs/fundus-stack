import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The local modules of the signed-in user, page by page (`GET /auth/local-modules`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useLocalModules(
  input?: ISortedListSelection<object>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<ILocalModule>, string | undefined>> {
  return usePlatformList({
    key: ["localModules", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.localModules.page(pageInput),
  });
}
