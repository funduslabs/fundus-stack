import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { readDocument } from "../../../services/readDocument.ts";
import { ORGANIZATION_API_PATH } from "../constants/ORGANIZATION_API_PATH.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";

/**
 * The organisation with its `ETag` (`GET /organization`), read once: a
 * background refetch would start the form again and drop a draft.
 *
 * @returns The query of the organisation.
 */
export function useOrganizationSettings(): UseQueryResult<IReadDocument<IOrganizationAttributes>> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({
    queryKey: key("organization"),
    queryFn: ({ signal }) => readDocument<IOrganizationAttributes>(fetch, ORGANIZATION_API_PATH, signal),
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  });
}
