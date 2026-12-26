import type { ISentRequest } from "@fundusstack/testing-sdk/steps";

/**
 * A request that opens an event stream.
 */
export interface EventStreamRequest {
  /** Port of the service. */
  readonly port: number;
  /** The request, with the client's headers. */
  readonly request: ISentRequest;
}
