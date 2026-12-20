import type { IModuleRow } from "./IModuleRow.ts";

/** The rows of the administration of modules, as `useModuleRows` reads them. */
export interface IModuleRows {
  /** The rows once the module list and the customer modules are read. */
  readonly rows: readonly IModuleRow[] | undefined;
  /** The first error of either read. */
  readonly error: Error | null;
  /** Reads both again. */
  readonly refetch: () => void;
}
