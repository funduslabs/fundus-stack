import { useQueryClient } from "@tanstack/react-query";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Reads everything about secrets again after a change.
 *
 * @returns The function that invalidates the answers.
 */
export function useRefreshSecrets(): () => Promise<void> {
  const queryClient = useQueryClient();
  const { keyOf } = useSecretsStore();
  return () => queryClient.invalidateQueries({ queryKey: keyOf() });
}
