import type { ApiError, PageCursor, RequestOptions } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { PlatformClient } from "../../interfaces/PlatformClient.ts";
import type { PlatformPage } from "../../interfaces/PlatformPage.ts";

/** What `usePlatformList` reads. */
export interface PlatformListQuery<TInput extends object, TItem> {
  /** The query key after the scope: `["users", "list"]`. */
  readonly key: readonly unknown[];
  /** The filter and page size of the list. */
  readonly input: TInput | undefined;
  /** Reads one page. */
  readonly readPage: (
    client: PlatformClient,
    input: TInput & PageCursor & RequestOptions,
  ) => Promise<IResult<PlatformPage<TItem>, ApiError>>;
}
