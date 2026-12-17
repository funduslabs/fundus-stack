import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { ICurrentSession } from "../interfaces/ICurrentSession.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/** The parts of `GET /auth/sessions/current` the profile reads. */
interface ISessionDocument {
  /** The session of the page. */
  readonly data: {
    readonly attributes: { readonly method?: "email_code" | "sso"; readonly breakGlass?: boolean };
  };
}

/**
 * How the user signed in to the session of the page (`GET /auth/sessions/current`).
 *
 * @returns The query of the current session.
 */
export function useCurrentSession(): UseQueryResult<ICurrentSession> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("identity", "session"),
    queryFn: async () => {
      const document = await sendJsonApi<ISessionDocument>(fetch, {
        method: "GET",
        path: "/auth/sessions/current",
      });
      const attributes = document?.data.attributes ?? {};
      return { method: attributes.method ?? "email_code", isBreakGlass: attributes.breakGlass === true };
    },
  });
}
