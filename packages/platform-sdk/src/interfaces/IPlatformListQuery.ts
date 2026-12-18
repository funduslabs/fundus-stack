import type { IApiError, IPageCursor, IRequestSettings } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { PlatformClient } from "./PlatformClient.ts";
import type { PlatformPage } from "./PlatformPage.ts";

/** What `usePlatformList` reads. */
export interface IPlatformListQuery<TInput extends object, TItem> {
  /** The query key after the scope: `["users", "list"]`. */
  readonly key: readonly unknown[];
  /** The filter and page size of the list; `{}` for none. */
  readonly input: TInput;
  /** Reads one page. */
  readonly readPage: (
    client: PlatformClient,
    input: TInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<PlatformPage<TItem>, IApiError>>;
}
