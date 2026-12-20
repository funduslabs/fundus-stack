import type { UseQueryResult } from "@tanstack/react-query";
import type { IVersionedIdentityProvider } from "../interfaces/IVersionedIdentityProvider.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One identity provider with its `etag` (`GET /identity-providers/{id}`).
 * Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useIdentityProvider(id: string | undefined): UseQueryResult<IVersionedIdentityProvider> {
  return usePlatformItem({
    key: ["identityProviders", "get"],
    id,
    read: (client, itemId, options) => client.identityProviders.get(itemId, options),
  });
}
