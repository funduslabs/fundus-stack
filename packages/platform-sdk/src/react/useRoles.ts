import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Role } from "../interfaces/Role.ts";
import type { RoleFilter } from "../interfaces/RoleFilter.ts";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The roles of the organisation, page by page (`GET /organization/roles`). */
export function useRoles(
  input?: SortedListInput<RoleFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Role>, string | undefined>> {
  return usePlatformList({
    key: ["roles", "list"],
    input,
    readPage: (client, pageInput) => client.roles.page(pageInput),
  });
}
