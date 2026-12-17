import type { IAccessRow } from "./IAccessRow.ts";

/** The rows of one access table and the state of their read. */
export interface IAccessRows {
  /** The roles or permissions the subject holds directly. */
  readonly rows: readonly IAccessRow[];
  /** Whether they are still being read. */
  readonly isLoading: boolean;
  /** Why they could not be read. */
  readonly error: Error | null;
  /** Reads them again. */
  readonly retry: () => void;
}
