import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../../providers/HostProvider.tsx";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/** The parts of `GET /organization` the profile reads. */
interface IOrganizationDocument {
  /** The organization. */
  readonly data: {
    readonly attributes: { readonly settings?: { readonly security?: { readonly mfaRequired?: boolean } } };
  };
}

/**
 * Whether the organization requires an authenticator app for sign-ins with
 * an email code (`settings.security.mfaRequired` of `GET /organization`).
 *
 * @returns The query of the setting.
 */
export function useIsMfaRequiredByOrganization(): UseQueryResult<boolean> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("identity", "mfa-required"),
    queryFn: async () => {
      const document = await sendJsonApi<IOrganizationDocument>(fetch, {
        method: "GET",
        path: "/organization",
      });
      return document?.data.attributes.settings?.security?.mfaRequired === true;
    },
  });
}
