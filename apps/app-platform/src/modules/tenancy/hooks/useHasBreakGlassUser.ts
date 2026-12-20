import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { hasBreakGlassUser } from "../services/hasBreakGlassUser.ts";

/**
 * Whether the organisation has an active break-glass user, read from its
 * active users (`GET /organization/users`) page by page until one is found;
 * it is read only while `isEnabled`, e.g. once enforcing single sign-on is
 * chosen. Below the users' key, so a change to a user reads it again.
 *
 * @param isEnabled Whether to read it.
 * @returns The query: `true` if one exists.
 */
export function useHasBreakGlassUser(isEnabled: boolean): UseQueryResult<boolean> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "users", "breakGlass"),
    queryFn: () => hasBreakGlassUser(client),
    enabled: isEnabled,
  });
}
