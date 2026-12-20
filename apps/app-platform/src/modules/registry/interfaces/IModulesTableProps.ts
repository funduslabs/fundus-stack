import type { IModuleRow } from "./IModuleRow.ts";

/** Props of `ModulesTable`. */
export interface IModulesTableProps {
  /** The rows, once read. */
  readonly rows: readonly IModuleRow[] | undefined;
  /** Why they could not be read. */
  readonly error: Error | null;
  /** Reads them again. */
  readonly onRetry: () => void;
}
