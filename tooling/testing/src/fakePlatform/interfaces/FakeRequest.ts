import type { IncomingMessage, ServerResponse } from "node:http";
import type { FakePlatformState } from "./FakePlatformState.ts";

/**
 * One request to the fake platform, with its parsed URL.
 */
export interface FakeRequest {
  /** The shared state. */
  readonly state: FakePlatformState;
  /** The incoming request. */
  readonly request: IncomingMessage;
  /** The response to write. */
  readonly response: ServerResponse;
  /** The request URL. */
  readonly url: URL;
}
