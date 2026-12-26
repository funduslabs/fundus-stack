import type { IApiOperation } from "./IApiOperation.ts";
import type { IReceivedResponse } from "./IReceivedResponse.ts";
import type { ISentRequest } from "./ISentRequest.ts";

/**
 * One request of a scenario with its response and the operation of the
 * service's OpenAPI document it addressed, if any.
 */
export interface IHttpExchange {
  /** What was sent. */
  readonly request: ISentRequest;
  /** What came back. */
  readonly response: IReceivedResponse;
  /** The operation whose method and path template the request matched. */
  readonly operation?: IApiOperation;
}
