import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { IJsonApiAnswer } from "../interfaces/IJsonApiAnswer.ts";
import type { ILinkage } from "../interfaces/ILinkage.ts";
import type { ILinkagePage } from "../interfaces/ILinkagePage.ts";
import { retryServerErrors } from "../services/retryServerErrors.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { useHost } from "./useHost.ts";

/**
 * The whole linkage of a relationship (`…/relationships/roles`, `…/permissions`), read page by page.
 *
 * @param path The path of the relationship below `/api/platform/v1/organization`.
 * @returns The query of the linkage.
 */
export function useOrganizationLinkage(path: string): UseQueryResult<readonly ILinkage[]> {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "organization", path),
    queryFn: async () => {
      const linkage: ILinkage[] = [];
      const read = new Set<string>();
      let next: string | null | undefined = path;
      // A link read before ends the loop, so a wrong `next` cannot repeat it forever.
      while (typeof next === "string" && !read.has(next)) {
        read.add(next);
        const answer: IJsonApiAnswer<ILinkagePage> = await sendJsonApi(fetch, { method: "GET", path: next });
        linkage.push(...(answer.document?.data ?? []));
        next = answer.document?.links?.next;
      }
      return linkage;
    },
    retry: retryServerErrors,
  });
}
