import { useQueryClient } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";

/**
 * Reads the invitations again after a change.
 *
 * @returns The function that marks them stale.
 */
export function useRefreshInvitations(): () => Promise<void> {
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return () => queryClient.invalidateQueries({ queryKey: key("invitations") });
}
