import type { ILocalModule, IPlatformClient } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { ILocalModuleChange } from "../interfaces/ILocalModuleChange.ts";

/**
 * Changes the user's local modules, each change with the `ETag` the module
 * has now, and then loads the page again: which modules it loads, and the
 * addresses its Content Security Policy allows, change with them.
 *
 * @param modules The user's local modules as read, to find a slug they have.
 * @returns The mutation.
 */
export function useChangeLocalModule(
  modules: readonly ILocalModule[],
): UseMutationResult<void, Error, ILocalModuleChange> {
  const { client } = usePlatformClient();
  const { reload } = useHost();
  return useMutation({
    mutationFn: (change) => apply(client, modules, change),
    onSuccess: reload,
  });
}

/** Sends one change: a slug the user has is changed and switched on instead of entered again. */
async function apply(
  client: IPlatformClient,
  modules: readonly ILocalModule[],
  change: ILocalModuleChange,
): Promise<void> {
  if (change.kind === "save") {
    const existing = modules.find((module) => module.slug === change.slug);
    if (existing === undefined) {
      valueOrThrow(await client.localModules.create({ slug: change.slug, url: change.url }));
      return;
    }
    const { etag } = valueOrThrow(await client.localModules.get(existing.id));
    valueOrThrow(await client.localModules.update(existing.id, { etag, url: change.url, isEnabled: true }));
    return;
  }
  const { etag } = valueOrThrow(await client.localModules.get(change.id));
  if (change.kind === "switch") {
    valueOrThrow(await client.localModules.update(change.id, { etag, isEnabled: change.isEnabled }));
  } else {
    valueOrThrow(await client.localModules.delete(change.id, { etag }));
  }
}
