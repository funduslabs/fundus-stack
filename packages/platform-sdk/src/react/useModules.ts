import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Module } from "../interfaces/Module.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { SortedListInput } from "@fundusstack/api-client";
import { usePlatformList } from "./usePlatformList.ts";

/** The modules of the organisation in their fixed order, page by page (`GET /organization/modules`). */
export function useModules(
  input?: SortedListInput<object>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Module>, string | undefined>> {
  return usePlatformList({
    key: ["modules", "list"],
    input,
    readPage: (client, pageInput) => client.modules.page(pageInput),
  });
}
