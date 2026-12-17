import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useHost } from "../providers/HostProvider.tsx";
import { retryServerErrors } from "../services/retryServerErrors.ts";
import { type JsonApiAnswer, sendJsonApi } from "../services/sendJsonApi.ts";

/** A resource of the organisation API as JSON:API returns it. */
interface OrganizationResource<TAttributes> {
  readonly type: string;
  readonly id: string;
  readonly attributes: TAttributes;
  readonly relationships?: Readonly<
    Record<
      string,
      { readonly data?: { readonly type: string; readonly id: string } | null | readonly unknown[] }
    >
  >;
}

/** A resource read for changing it: the resource and its `ETag` for `If-Match`. */
export interface EditableResource<TAttributes> {
  readonly resource: OrganizationResource<TAttributes>;
  readonly etag: string | undefined;
}

/**
 * One resource of the organisation API with its `ETag`, which the SDK does
 * not hand out but every `PATCH` and `DELETE` needs. Its query key is below
 * the SDK's, so invalidating `platformQueryKey(scope)` reads it again.
 */
export function useOrganizationResource<TAttributes>(
  path: string,
): UseQueryResult<EditableResource<TAttributes>> {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "organization", path),
    queryFn: async () => {
      const answer = await sendJsonApi<{ data: OrganizationResource<TAttributes> }>(fetch, {
        method: "GET",
        path,
      });
      if (answer.document === undefined) throw new Error(`GET ${path} returned no document.`);
      return { resource: answer.document.data, etag: answer.etag };
    },
    retry: retryServerErrors,
  });
}

/** Linkage of a relationship (`{ type, id, meta? }`) as `GET …/relationships/<name>` returns it. */
export interface Linkage {
  readonly type: string;
  readonly id: string;
  readonly meta?: { readonly includeSubteams?: boolean; readonly assignedAt?: string };
}

/** One page of a linkage, with the link of the next one. */
interface LinkagePage {
  readonly data: readonly Linkage[];
  readonly links?: { readonly next?: string | null };
}

/** The whole linkage of a relationship (`…/relationships/roles`, `…/permissions`), read page by page. */
export function useOrganizationLinkage(path: string): UseQueryResult<readonly Linkage[]> {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "organization", path),
    queryFn: async () => {
      const linkage: Linkage[] = [];
      const read = new Set<string>();
      let next: string | null | undefined = path;
      // A link read before ends the loop, so a wrong `next` cannot repeat it forever.
      while (typeof next === "string" && !read.has(next)) {
        read.add(next);
        const answer: JsonApiAnswer<LinkagePage> = await sendJsonApi(fetch, { method: "GET", path: next });
        linkage.push(...(answer.document?.data ?? []));
        next = answer.document?.links?.next;
      }
      return linkage;
    },
    retry: retryServerErrors,
  });
}
