import type { ISecretRow } from "./ISecretRow.ts";

/** The secrets of a folder as the table shows them, page by page. */
export interface ISecretRowsQuery {
  /** The rows read so far. */
  readonly rows: readonly ISecretRow[];
  /** Whether the first page is being read. */
  readonly isPending: boolean;
  /** Why a page could not be read. */
  readonly error: Error | null;
  /** Whether there is another page. */
  readonly hasNextPage: boolean;
  /** Whether the next page is being read. */
  readonly isFetchingNextPage: boolean;
  /** Reads the next page. */
  readonly fetchNextPage: () => void;
  /** Reads the rows again. */
  readonly refetch: () => void;
}
