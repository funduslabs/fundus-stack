import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IPageCursor } from "../../api/interfaces/IPageCursor.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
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
