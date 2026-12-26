import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IUser } from "../interfaces/IUser.ts";
import type { IUserFilter } from "../interfaces/IUserFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The users of the organisation, page by page (`GET /organization/users`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useUsers(
  input?: ISortedListSelection<IUserFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IUser>, string | undefined>> {
  return usePlatformList({
    key: ["users", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.users.page(pageInput),
  });
}
