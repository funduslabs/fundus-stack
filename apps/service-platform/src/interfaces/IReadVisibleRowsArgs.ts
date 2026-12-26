import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { IListVisibility } from "./IListVisibility.ts";
import type { ILookupPermittedIdsArgs } from "./ILookupPermittedIdsArgs.ts";

/**
 * What `readVisibleRows` needs to answer a `readListPage` request with the
 * rows the principal may see.
 */
export interface IReadVisibleRowsArgs<TRow> extends ILookupPermittedIdsArgs {
  /** What `lookupListVisibility` found for the same resource type and permission. */
  readonly visibility: IListVisibility;
  /** The request of `readListPage`. */
  readonly request: IListRowsRequest;
  /** Reads the rows of the tenant among `visibleIds` (every row when `undefined`), filters applied. */
  readonly readRows: (
    request: IListRowsRequest,
    visibleIds: readonly string[] | undefined,
  ) => Promise<readonly TRow[]>;
  /** The cursor value of a row for a sort field, as `readListPage` takes it. */
  readonly valueOf: (row: TRow, field: string) => string;
}
