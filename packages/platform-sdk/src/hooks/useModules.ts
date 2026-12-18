import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Module } from "../interfaces/Module.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { ISortedListSelection } from "@fundusstack/api-client";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The modules of the organisation in their fixed order, page by page (`GET /organization/modules`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useModules(
  input?: ISortedListSelection<object>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Module>, string | undefined>> {
  return usePlatformList({
    key: ["modules", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.modules.page(pageInput),
  });
}
