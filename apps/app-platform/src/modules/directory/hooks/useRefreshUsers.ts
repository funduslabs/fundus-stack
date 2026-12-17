import { useQueryClient } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";

/**
 * Reads the users again after a change: the list and every user's page.
 *
 * @returns The function that marks them stale.
 */
export function useRefreshUsers(): () => Promise<void> {
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return () => queryClient.invalidateQueries({ queryKey: key("users") });
}
