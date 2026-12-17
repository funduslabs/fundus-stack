import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IAccount } from "../interfaces/IAccount.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/** The parts of `GET /auth/me` the profile reads. */
interface IMeDocument {
  /** The user. */
  readonly data: {
    readonly attributes: {
      readonly displayName?: string;
      readonly email?: string;
      readonly managedBy?: string | null;
    };
  };
}

/**
 * The signed-in user's name and email address (`GET /auth/me`).
 *
 * @returns The query of the account.
 */
export function useAccount(): UseQueryResult<IAccount> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("identity", "me"),
    queryFn: async () => {
      const document = await sendJsonApi<IMeDocument>(fetch, { method: "GET", path: "/auth/me" });
      const attributes = document?.data.attributes ?? {};
      return {
        displayName: attributes.displayName ?? "",
        email: attributes.email ?? "",
        isManaged: (attributes.managedBy ?? null) !== null,
      };
    },
  });
}
