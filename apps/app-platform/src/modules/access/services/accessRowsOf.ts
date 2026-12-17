import type { UseQueryResult } from "@tanstack/react-query";
import type { IAccessRow } from "../interfaces/IAccessRow.ts";
import type { IAccessRows } from "../interfaces/IAccessRows.ts";

/**
 * The rows of an access table with the state of the read they come from.
 *
 * @param query The read of the subject's assignments.
 * @param rows The rows made of it.
 * @returns The rows and the state.
 */
export function accessRowsOf(query: UseQueryResult, rows: readonly IAccessRow[]): IAccessRows {
  return {
    rows,
    isLoading: query.isPending,
    error: query.error,
    retry: () => void query.refetch(),
  };
}
