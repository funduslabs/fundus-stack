import type { IModuleRow } from "./IModuleRow.ts";

/** The rows of the administration of modules, as `useModuleRows` reads them. */
export interface IModuleRows {
  /** The rows once they are read. */
  readonly rows: readonly IModuleRow[] | undefined;
  /** Why they could not be read. */
  readonly error: Error | null;
  /** Reads them again. */
  readonly refetch: () => void;
}
