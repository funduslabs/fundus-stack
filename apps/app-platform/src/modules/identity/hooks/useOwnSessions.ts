import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOwnSession } from "../interfaces/IOwnSession.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/** `GET /organization/users/{userId}/sessions`. */
interface ISessionsDocument {
  /** The user's browser sessions. */
  readonly data: readonly {
    readonly id: string;
    readonly attributes: Omit<IOwnSession, "id" | "isCurrent"> & { readonly isCurrent?: boolean };
  }[];
}

/**
 * The browsers the signed-in user is signed in with, the most recently
 * active first (`GET /organization/users/{userId}/sessions` with their own id).
 *
 * @returns The query of the sessions.
 */
export function useOwnSessions(): UseQueryResult<readonly IOwnSession[]> {
  const { fetch, session } = useHost();
  const key = useScopedQueryKey();
  const userId = encodeURIComponent(session.principal.id);
  return useQuery({
    queryKey: key("identity", "sessions"),
    queryFn: async () => {
      const document = await sendJsonApi<ISessionsDocument>(fetch, {
        method: "GET",
        path: `/organization/users/${userId}/sessions?sort=-lastActiveAt&page[size]=100`,
      });
      return (document?.data ?? []).map(({ id, attributes }) => ({
        id,
        method: attributes.method,
        isCurrent: attributes.isCurrent === true,
        lastActiveAt: attributes.lastActiveAt,
        userAgent: attributes.userAgent,
        ipAddress: attributes.ipAddress,
      }));
    },
  });
}
