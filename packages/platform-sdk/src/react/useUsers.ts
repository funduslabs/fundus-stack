import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import type { User } from "../interfaces/User.ts";
import type { UserFilter } from "../interfaces/UserFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The users of the organisation, page by page (`GET /organization/users`). */
export function useUsers(
  input?: SortedListInput<UserFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<User>, string | undefined>> {
  return usePlatformList({
    key: ["users", "list"],
    input,
    readPage: (client, pageInput) => client.users.page(pageInput),
  });
}
