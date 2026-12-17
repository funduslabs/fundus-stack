import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { isHidden } from "../../../services/isHidden.ts";
import type { IUserAttributes } from "../interfaces/IUserAttributes.ts";
import { readUser } from "../services/readUser.ts";

/**
 * One user of the organization with its `ETag` (`GET /organization/users/{id}`);
 * a user the platform does not show is not asked for again.
 *
 * @param userId The id from the address.
 * @returns The query of the user.
 */
export function useUserDocument(userId: string): UseQueryResult<IReadDocument<IUserAttributes>> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("users", userId, "document"),
    queryFn: async ({ signal }) => {
      const user = await readUser(fetch, userId, signal);
      if (!user.isOk) throw user.error;
      return user.value;
    },
    retry: (failures, error) => !isHidden(error) && failures < 2,
  });
}
