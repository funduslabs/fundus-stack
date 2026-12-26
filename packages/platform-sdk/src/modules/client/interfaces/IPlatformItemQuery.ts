import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IPlatformClient } from "./IPlatformClient.ts";

/** What `usePlatformItem` reads. */
export interface IPlatformItemQuery<TItem> {
  /** The query key after the scope: `["users", "get"]`. */
  readonly key: readonly unknown[];
  /** The id to read; the query waits while it is `undefined`. */
  readonly id: string | undefined;
  /** Reads the item. */
  readonly read: (
    client: IPlatformClient,
    id: string,
    options: IRequestSettings,
  ) => Promise<IResult<TItem, IApiError>>;
}
