import type { IError, IResult } from "@fundusstack/platform-sdk/core";

/**
 * Calls a target through the way out of `service-gateway` instead of
 * connecting to it: the function `createWayOutFetch` of `@fundusstack/server-sdk/http`
 * returns, with the JWT of the service for the tenant of the client.
 */
export interface IOAuthWayOut {
  (
    url: URL,
    init: {
      readonly method: string;
      readonly headers: Readonly<Record<string, string>>;
      readonly body?: string;
      readonly redirect: "error";
      readonly signal: AbortSignal;
    },
  ): Promise<IResult<Response, IError>>;
}
