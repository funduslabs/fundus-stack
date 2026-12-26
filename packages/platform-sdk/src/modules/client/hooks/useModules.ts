import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IModule } from "../interfaces/IModule.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The modules of the organisation in their fixed order, page by page (`GET /organization/modules`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useModules(
  input?: ISortedListSelection<object>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IModule>, string | undefined>> {
  return usePlatformList({
    key: ["modules", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.modules.page(pageInput),
  });
}
