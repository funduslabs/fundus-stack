import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderFilter } from "../interfaces/IIdentityProviderFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The OIDC identity providers of the organisation, page by page (`GET /identity-providers`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useIdentityProviders(
  input?: ISortedListSelection<IIdentityProviderFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IIdentityProvider>, string | undefined>> {
  return usePlatformList({
    key: ["identityProviders", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.identityProviders.page(pageInput),
  });
}
