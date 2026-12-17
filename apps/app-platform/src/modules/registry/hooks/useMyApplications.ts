import { type InfiniteData, type UseInfiniteQueryResult, useInfiniteQuery } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { authorizedApplicationsPathOf } from "../services/authorizedApplicationsPathOf.ts";
import type { IAuthorizedApplicationsPage } from "../interfaces/IAuthorizedApplicationsPage.ts";
import { nextApplicationsPageOf } from "../services/nextApplicationsPageOf.ts";
import { readAuthorizedApplicationsPage } from "../services/readAuthorizedApplicationsPage.ts";

/**
 * The applications the signed-in user authorised, the latest first, 100 per page.
 *
 * @returns The query.
 */
export function useMyApplications(): UseInfiniteQueryResult<
  InfiniteData<IAuthorizedApplicationsPage, string>
> {
  const { session, fetch } = useHost();
  const userId = session.principal.id;
  return useInfiniteQuery({
    queryKey: ["platform", "users", userId, "applications"],
    queryFn: async ({ pageParam }) => {
      const page = await readAuthorizedApplicationsPage(fetch, pageParam);
      if (!page.isOk) throw page.error;
      return page.value;
    },
    initialPageParam: `${authorizedApplicationsPathOf(userId)}?page[size]=100&sort=-authorizedAt`,
    getNextPageParam: nextApplicationsPageOf,
  });
}
