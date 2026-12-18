import type { IError, IResult } from "@fundusstack/core";
import type { IWayOutRequestInit } from "./IWayOutRequestInit.ts";

/**
 * Calls a URL a tenant entered through the way out: resolves with the
 * answer of the target, or with why there is none.
 */
export type IWayOutFetch = (
  url: string | URL,
  init?: IWayOutRequestInit,
) => Promise<IResult<Response, IError>>;
