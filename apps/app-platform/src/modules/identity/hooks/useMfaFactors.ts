import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/** `GET /auth/mfa-factors`. */
interface IMfaFactorsDocument {
  /** The user's authenticator apps. */
  readonly data: readonly {
    readonly id: string;
    readonly attributes: Omit<IMfaFactor, "id">;
  }[];
}

/**
 * The signed-in user's own authenticator apps (`GET /auth/mfa-factors`).
 *
 * @returns The query of the apps.
 */
export function useMfaFactors(): UseQueryResult<readonly IMfaFactor[]> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("identity", "mfa-factors"),
    queryFn: async () => {
      const document = await sendJsonApi<IMfaFactorsDocument>(fetch, {
        method: "GET",
        path: "/auth/mfa-factors",
      });
      return (document?.data ?? []).map(({ id, attributes }) => ({
        id,
        name: attributes.name,
        status: attributes.status,
        lastUsedAt: attributes.lastUsedAt,
      }));
    },
  });
}
