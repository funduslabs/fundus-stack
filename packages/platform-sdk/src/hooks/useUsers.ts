import type { ISortedListSelection } from "@fundusstack/api-client";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { User } from "../interfaces/User.ts";
import type { UserFilter } from "../interfaces/UserFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The users of the organisation, page by page (`GET /organization/users`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useUsers(
  input?: ISortedListSelection<UserFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<User>, string | undefined>> {
  return usePlatformList({
    key: ["users", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.users.page(pageInput),
  });
}
