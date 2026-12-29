import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import type { IIdentityProviderStatusChange } from "../interfaces/IIdentityProviderStatusChange.ts";
import { useIdentityProviderFailure } from "./useIdentityProviderFailure.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * Enables or disables a provider with `If-Match` (`PATCH /identity-providers/{id}`)
 * and says so in a toast.
 *
 * @returns The mutation, which takes the provider as read and its new status.
 */
export function useSetIdentityProviderStatus(): UseMutationResult<
  IVersionedIdentityProvider,
  Error,
  IIdentityProviderStatusChange
> {
  const t = useIdentityProvidersText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const onError = useIdentityProviderFailure();
  return useMutation({
    mutationFn: ({ provider, status }: IIdentityProviderStatusChange) =>
      client.identityProviders.update(provider.id, { etag: provider.etag, status }).then(valueOrThrow),
    onSuccess: (updated) => {
      // The answer carries the new ETag; the next change needs it at once.
      queryClient.setQueryData(platformQueryKey(scope, "identityProviders", "get", updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "identityProviders", "list") });
      toast(t.fixed(updated.status === "active" ? "detailEnabled" : "detailDisabled"), {
        variant: "success",
      });
    },
    onError,
  });
}
