import type { IResult } from "@fundusstack/core";
import type { ApiError } from "./ApiError.ts";
import type { PageCursor } from "./PageCursor.ts";
import type { RequestOptions } from "./RequestOptions.ts";
import type { ResourcePage } from "./ResourcePage.ts";

/** How every list of a service is read: all items, or page by page. */
export interface ListOperations<TInput, TItem> {
  /** Every item, page by page as the iteration goes on; a failure is the last result. */
  readonly list: (input?: TInput) => AsyncIterable<IResult<TItem, ApiError>>;
  /** One page; pass the `after` of a page to read the next one. */
  readonly page: (
    input?: TInput & PageCursor & RequestOptions,
  ) => Promise<IResult<ResourcePage<TItem>, ApiError>>;
}
