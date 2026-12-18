import type { IApiError, IPageCursor, IRequestSettings } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IPlatformClient } from "./IPlatformClient.ts";
import type { IPlatformPage } from "./IPlatformPage.ts";

/** What `usePlatformList` reads. */
export interface IPlatformListQuery<TInput extends object, TItem> {
  /** The query key after the scope: `["users", "list"]`. */
  readonly key: readonly unknown[];
  /** The filter and page size of the list; `{}` for none. */
  readonly input: TInput;
  /** Reads one page. */
  readonly readPage: (
    client: IPlatformClient,
    input: TInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<TItem>, IApiError>>;
}
