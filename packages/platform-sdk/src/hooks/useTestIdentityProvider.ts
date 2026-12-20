import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import type { IIdentityProviderTest } from "../interfaces/IIdentityProviderTest.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "../services/valueOrThrow.ts";

/**
 * Tests an identity provider (`POST /identity-providers/{id}/test`) as a
 * mutation: the platform fetches its discovery document and keys and
 * answers each check. A failed check is part of the data, not an error;
 * the error is only that the test could not run (e.g. `not_found`).
 *
 * @param id The id of the provider.
 * @returns The mutation; `mutate()` runs the test again.
 */
export function useTestIdentityProvider(id: string): UseMutationResult<IIdentityProviderTest, Error, void> {
  const { client } = usePlatformClient();
  return useMutation({
    mutationFn: async () => valueOrThrow(await client.identityProviders.test(id)),
  });
}
