import type { IReadListPageArgs } from "@fundusstack/server-sdk/http";
import type { ICountVisibleRowsArgs } from "./ICountVisibleRowsArgs.ts";

/**
 * What `readVisibleListPage` needs: the query with the sort of the list,
 * and how to read the rows the principal may see.
 */
export interface IReadVisibleListPageArgs<TRow>
  extends Omit<IReadListPageArgs<TRow>, "query" | "readRows" | "valueOf">, ICountVisibleRowsArgs<TRow> {
  /** The validated query; `page[total]` asks for the number of rows of all pages. */
  readonly query: IReadListPageArgs<TRow>["query"] & {
    readonly "page[total]"?: "true" | "false" | undefined;
  };
}
