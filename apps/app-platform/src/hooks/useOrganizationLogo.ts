import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { ORGANIZATION_LOGO_API_PATH } from "../constants/ORGANIZATION_LOGO_API_PATH.ts";
import type { IOrganizationLogoAttributes } from "../interfaces/IOrganizationLogoAttributes.ts";
import type { IReadDocument } from "../interfaces/IReadDocument.ts";
import { readDocument } from "../services/readDocument.ts";
import { useHost } from "./useHost.ts";
import { useScopedQueryKey } from "./useScopedQueryKey.ts";

/** How long a logo is shown before a page that gets the focus reads it again. */
const STALE_MS = 60_000;

/**
 * The logo of the organization with its `ETag`. The navigation and the
 * settings share it, so a change shows in both at once; other open pages read
 * it again when they get the focus. It fails at the first error: the
 * initials stand in for it.
 *
 * @returns The query of the logo.
 */
export function useOrganizationLogo(): UseQueryResult<IReadDocument<IOrganizationLogoAttributes>> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("organizationLogo"),
    queryFn: ({ signal }) =>
      readDocument<IOrganizationLogoAttributes>(fetch, ORGANIZATION_LOGO_API_PATH, signal),
    staleTime: STALE_MS,
    retry: false,
  });
}
