import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";

/**
 * Reads the members of the teams again, for example after one of them was deleted.
 *
 * @returns The function that marks them stale.
 */
export function useRefreshTeamMembers(): () => Promise<unknown> {
  const { client: _client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      CHANGES.members.map((key) =>
        queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, ...key) }),
      ),
    );
}
