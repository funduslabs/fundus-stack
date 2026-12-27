import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IWayOutRequestInit } from "./IWayOutRequestInit.ts";

/**
 * Calls a URL a tenant entered through the way out: resolves with the
 * answer of the target, or with why there is none.
 */
export interface IWayOutFetch {
  (url: string | URL, init?: IWayOutRequestInit): Promise<IResult<Response, IError>>;
}
