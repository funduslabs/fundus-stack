import type { PlatformClient } from "../../interfaces/PlatformClient.ts";
import type { RequestOptions } from "../../interfaces/RequestOptions.ts";

/** What `usePlatformItem` reads. */
export interface PlatformItemQuery<TItem> {
  /** The query key after the scope: `["users", "get"]`. */
  readonly key: readonly unknown[];
  /** The id to read; the query waits while it is `undefined`. */
  readonly id: string | undefined;
  /** Reads the item. */
  readonly read: (client: PlatformClient, id: string, options: RequestOptions) => Promise<TItem>;
}
