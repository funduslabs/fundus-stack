import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { Assignee } from "../interfaces/Assignee.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/** Everyone a role is assigned to directly, page by page (`GET /organization/roles/{id}/relationships/assignees`); waits while the id is `undefined`. */
export function useRoleAssignees(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Assignee>, string | undefined>> {
  const { client, tenantId } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(tenantId, "roles", "assignees", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : ({ pageParam }) =>
            client.roles.assigneesPage(id, {
              ...input,
              ...(pageParam === undefined ? {} : { after: pageParam }),
            }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.after,
  });
}
