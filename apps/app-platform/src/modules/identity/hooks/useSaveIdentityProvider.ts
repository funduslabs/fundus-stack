import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";
import type { IUseSaveIdentityProviderArgs } from "../interfaces/IUseSaveIdentityProviderArgs.ts";
import { identityProviderChangesOf } from "../services/identityProviderChangesOf.ts";

/**
 * Creates a provider (`POST /identity-providers`) or changes one with
 * `If-Match` (`PATCH /identity-providers/{id}`), and keeps the answer, which
 * never holds the secret, as the provider's current state.
 *
 * @param args The provider to change, if any, what reports a new one, what gets the saved one and what gets a refusal.
 * @returns The mutation; its variables hold the typed secret, so it leaves the cache once the form is gone.
 */
export function useSaveIdentityProvider({
  provider,
  flow,
  onSaved,
  onError,
}: IUseSaveIdentityProviderArgs): UseMutationResult<
  IVersionedIdentityProvider,
  Error,
  IIdentityProviderDraft
> {
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: flow.track(async (draft: IIdentityProviderDraft) => {
      const changes = identityProviderChangesOf(draft);
      return valueOrThrow(
        provider === undefined
          ? await client.identityProviders.create({ ...changes, clientSecret: draft.clientSecret })
          : await client.identityProviders.update(provider.id, { ...changes, etag: provider.etag }),
      );
    }),
    onSuccess: (saved) => {
      queryClient.setQueryData(platformQueryKey(scope, "identityProviders", "get", saved.id), saved);
      void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "identityProviders", "list") });
      onSaved(saved);
    },
    onError,
  });
}
