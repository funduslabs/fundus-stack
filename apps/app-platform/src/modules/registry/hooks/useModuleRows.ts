import { useHost } from "../../../hooks/useHost.ts";
import type { IModuleRows } from "../interfaces/IModuleRows.ts";
import { moduleRowsOf } from "../services/moduleRowsOf.ts";
import { useAllCustomerModules } from "./useAllCustomerModules.ts";

/**
 * The rows of the administration of modules, with the state this
 * page found for each.
 *
 * @returns The rows once they are read, the error, and what reads them again.
 */
export function useModuleRows(): IModuleRows {
  const { modules } = useHost();
  const { data, error, refetch } = useAllCustomerModules();
  return {
    rows: data === undefined ? undefined : moduleRowsOf(data, modules),
    error,
    refetch: () => void refetch(),
  };
}
