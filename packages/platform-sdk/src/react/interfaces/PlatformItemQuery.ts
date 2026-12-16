import type { ApiError, RequestOptions } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { PlatformClient } from "../../interfaces/PlatformClient.ts";

/** What `usePlatformItem` reads. */
export interface PlatformItemQuery<TItem> {
  /** The query key after the scope: `["users", "get"]`. */
  readonly key: readonly unknown[];
  /** The id to read; the query waits while it is `undefined`. */
  readonly id: string | undefined;
  /** Reads the item. */
  readonly read: (
    client: PlatformClient,
    id: string,
    options: RequestOptions,
  ) => Promise<IResult<TItem, ApiError>>;
}
