import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IListedModule } from "../interfaces/IListedModule.ts";
import { readListedModules } from "../services/readListedModules.ts";

/**
 * The modules of the tenant in registration order, with where each comes
 * from (`GET /organization/modules`), read afresh for the administration.
 *
 * @returns The query.
 */
export function useListedModules(): UseQueryResult<IListedModule[]> {
  const { fetch } = useHost();
  const key = useScopedQueryKey();
  return useQuery({ queryKey: key("modules", "listed"), queryFn: () => readListedModules(fetch) });
}
