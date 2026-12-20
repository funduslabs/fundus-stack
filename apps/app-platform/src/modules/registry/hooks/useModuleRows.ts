import { useHost } from "../../../hooks/useHost.ts";
import type { IModuleRows } from "../interfaces/IModuleRows.ts";
import { moduleRowsOf } from "../services/moduleRowsOf.ts";
import { useAllCustomerModules } from "./useAllCustomerModules.ts";
import { useListedModules } from "./useListedModules.ts";

/**
 * The rows of the administration of modules: the module list and the
 * customer modules, with the state this page found for each.
 *
 * @returns The rows once both are read, the first error, and what reads them again.
 */
export function useModuleRows(): IModuleRows {
  const { modules } = useHost();
  const listed = useListedModules();
  const customer = useAllCustomerModules();
  const rows =
    listed.data === undefined || customer.data === undefined
      ? undefined
      : moduleRowsOf(listed.data, customer.data, modules);
  return {
    rows,
    error: listed.error ?? customer.error,
    refetch: () => {
      void listed.refetch();
      void customer.refetch();
    },
  };
}
