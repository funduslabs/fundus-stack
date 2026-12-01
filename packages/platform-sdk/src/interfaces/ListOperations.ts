import type { PageCursor } from "./PageCursor.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { RequestOptions } from "./RequestOptions.ts";

/** How every list of the platform is read: all items, or page by page. */
export interface ListOperations<TInput, TItem> {
  /** Every item, page by page as the iteration goes on. */
  readonly list: (input?: TInput) => AsyncIterable<TItem>;
  /** One page; pass the `after` of a page to read the next one. */
  readonly page: (input?: TInput & PageCursor & RequestOptions) => Promise<PlatformPage<TItem>>;
}
