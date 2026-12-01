import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/** The direct members of a team, page by page (`GET /organization/teams/{id}/relationships/members`); waits while the id is `undefined`. */
export function useTeamMembers(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<TeamMember>, string | undefined>> {
  const { client, tenantId } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(tenantId, "teams", "members", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : ({ pageParam }) =>
            client.teams.membersPage(id, {
              ...input,
              ...(pageParam === undefined ? {} : { after: pageParam }),
            }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.after,
  });
}
