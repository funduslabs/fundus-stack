import type { IIdentityProvider, IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";

/**
 * Reads an identity provider of the list with its `ETag` before an action of its menu.
 *
 * @returns The function that reads it and passes it on.
 */
export function useReadIdentityProvider(): (
  row: IIdentityProvider,
  onRead: (current: IVersionedIdentityProvider) => void,
) => void {
  const { client } = usePlatformClient();
  return useReadCurrent(({ id }: IIdentityProvider) => client.identityProviders.get(id).then(valueOrThrow));
}
