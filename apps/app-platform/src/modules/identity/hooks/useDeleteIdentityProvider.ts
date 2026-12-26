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
 * @param provider The provider as read.
 * @returns The mutation.
 */
export function useDeleteIdentityProvider(
  provider: IVersionedIdentityProvider,
): UseMutationResult<void, Error, void> {
  const t = useIdentityProvidersText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const onError = useIdentityProviderFailure();
  return useMutation({
    mutationFn: () =>
      client.identityProviders.delete(provider.id, { etag: provider.etag }).then(valueOrThrow),
    onSuccess: () => {
      toast(t("detailDeleted"), { variant: "success" });
      queryClient.removeQueries({
        queryKey: platformQueryKey(scope, "identityProviders", "get", provider.id),
      });
      void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "identityProviders", "list") });
      void navigate({ to: IDENTITY_PROVIDERS_PATH });
    },
    onError,
  });
}
