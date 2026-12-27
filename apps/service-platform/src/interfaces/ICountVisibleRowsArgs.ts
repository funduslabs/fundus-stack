import type { IReadVisibleRowsArgs } from "./IReadVisibleRowsArgs.ts";

/** What `countVisibleRows` needs: the list to count, without the request of a page. */
export type ICountVisibleRowsArgs<TRow> = Omit<IReadVisibleRowsArgs<TRow>, "request">;
