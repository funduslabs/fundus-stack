import { useQueryClient } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";

/**
 * Reads the user's authenticator apps or sessions again after a change.
 *
 * @returns The function that invalidates one part (`mfa-factors`, `sessions`) of the profile.
 */
export function useInvalidateIdentity(): (part: "mfa-factors" | "sessions") => Promise<void> {
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return (part) => queryClient.invalidateQueries({ queryKey: key("identity", part) });
}
