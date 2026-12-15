import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { Assignee } from "../interfaces/Assignee.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { firstPageParam } from "../services/firstPageParam.ts";
import { nextPageParam } from "../services/nextPageParam.ts";
import { platformQueryKey } from "../services/platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "../services/valueOrThrow.ts";

/**
 * Everyone a role is assigned to directly, page by page (`GET /organization/roles/{id}/relationships/assignees`); waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useRoleAssignees(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Assignee>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, "roles", "assignees", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : async ({ pageParam, signal }) =>
            valueOrThrow(
              await client.roles.assigneesPage(id, {
                ...input,
                ...(pageParam === undefined ? {} : { after: pageParam }),
                signal,
              }),
            ),
    initialPageParam: firstPageParam(),
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}
