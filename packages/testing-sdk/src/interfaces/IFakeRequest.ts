import type { IncomingMessage, ServerResponse } from "node:http";
import type { IFakePlatformState } from "./IFakePlatformState.ts";

/**
 * One request to the fake platform, with its parsed URL.
 */
export interface IFakeRequest {
  /** The shared state. */
  readonly state: IFakePlatformState;
  /** The incoming request. */
  readonly request: IncomingMessage;
  /** The response to write. */
  readonly response: ServerResponse;
  /** The request URL. */
  readonly url: URL;
}
