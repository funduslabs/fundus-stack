import type { IApiError, IRequestSettings } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { PlatformClient } from "./PlatformClient.ts";

/** What `usePlatformItem` reads. */
export interface IPlatformItemQuery<TItem> {
  /** The query key after the scope: `["users", "get"]`. */
  readonly key: readonly unknown[];
  /** The id to read; the query waits while it is `undefined`. */
  readonly id: string | undefined;
  /** Reads the item. */
  readonly read: (
    client: PlatformClient,
    id: string,
    options: IRequestSettings,
  ) => Promise<IResult<TItem, IApiError>>;
}
