import type { IIdentityProviderTest } from "@fundusstack/platform-sdk";
import { useTestIdentityProvider } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import type { UseMutationResult } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * The test of a provider (`POST /identity-providers/{id}/test`): its
 * checks stay on the page; a test that cannot run is reported in a toast.
 *
 * @param id The id of the provider.
 * @returns The test and what runs it.
 */
export function useIdentityProviderTest(id: string): {
  readonly test: UseMutationResult<IIdentityProviderTest, Error, void>;
  readonly run: () => void;
} {
  const t = useIdentityProvidersText();
  const { i18n } = useHost();
  const test = useTestIdentityProvider(id);
  const run = (): void =>
    test.mutate(undefined, {
      onError: (error) =>
        toast(t.fixed("testCouldNotRun"), { description: errorText(i18n, error), variant: "error" }),
    });
  return { test, run };
}
