import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { IDENTITY_PROVIDERS_PATH } from "../../../constants/IDENTITY_PROVIDERS_PATH.ts";
import { useIdentityProviderFailure } from "./useIdentityProviderFailure.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * Deletes a provider with `If-Match` (`DELETE /identity-providers/{id}`),
 * says so in a toast and goes back to the list.
 *
 * @returns The mutation, which takes the provider as read.
 */
export function useDeleteIdentityProvider(): UseMutationResult<void, Error, IVersionedIdentityProvider> {
  const t = useIdentityProvidersText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const onError = useIdentityProviderFailure();
  return useMutation({
    mutationFn: (provider: IVersionedIdentityProvider) =>
      client.identityProviders.delete(provider.id, { etag: provider.etag }).then(valueOrThrow),
    onSuccess: (_, provider) => {
      toast(t.fixed("detailDeleted"), { variant: "success" });
      queryClient.removeQueries({
        queryKey: platformQueryKey(scope, "identityProviders", "get", provider.id),
      });
      void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "identityProviders", "list") });
      void navigate({ to: IDENTITY_PROVIDERS_PATH });
    },
    onError,
  });
}
