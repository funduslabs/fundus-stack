import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "./useHost.ts";
import { useWriteErrorToast } from "./useWriteErrorToast.ts";

/**
 * Switches off every local module the page loaded, each with the `ETag` it
 * has now, and loads the page again: without them it loads the registered
 * modules, under a Content Security Policy without the local addresses.
 *
 * @returns The mutation.
 */
export function useSwitchOffLocalModules(): UseMutationResult<void, Error, void> {
  const { client } = usePlatformClient();
  const { localModules, reload } = useHost();
  const showError = useWriteErrorToast();
  return useMutation({
    mutationFn: async () => {
      for (const { id } of localModules) {
        const current = valueOrThrow(await client.localModules.get(id));
        valueOrThrow(await client.localModules.update(id, { etag: current.etag, isEnabled: false }));
      }
    },
    onSuccess: reload,
    onError: showError,
  });
}
