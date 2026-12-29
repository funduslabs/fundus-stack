import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * Reports a refused change of a provider in a toast, with the reason in
 * the page's language (such as the last active provider while single
 * sign-on is enforced), and reads the providers again, so a change made
 * meanwhile shows.
 *
 * @returns The function that reports an error.
 */
export function useIdentityProviderFailure(): (error: Error) => void {
  const t = useIdentityProvidersText();
  const { i18n } = useHost();
  const queryClient = useQueryClient();
  const { client: _client, ...scope } = usePlatformClient();
  return (error) => {
    toast(t.fixed("detailActionFailed"), { description: errorText(i18n, error), variant: "error" });
    void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "identityProviders") });
  };
}
