import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "./IApiError.ts";
import type { IPageCursor } from "./IPageCursor.ts";
import type { IRequestSettings } from "./IRequestSettings.ts";
import type { IResourcePage } from "./IResourcePage.ts";

/** How every list of a service is read: all items, or page by page. */
export interface IListOperations<TInput, TItem> {
  /** Every item, page by page as the iteration goes on; a failure is the last result. */
  readonly list: (input?: TInput) => AsyncIterable<IResult<TItem, IApiError>>;
  /** One page; pass the `after` of a page to read the next one. */
  readonly page: (
    input?: TInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IResourcePage<TItem>, IApiError>>;
}
