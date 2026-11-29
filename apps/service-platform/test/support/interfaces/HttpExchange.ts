import type { OperationDefinition } from "../../../src/generated/interfaces/OperationDefinition.ts";
import type { ReceivedResponse } from "./ReceivedResponse.ts";
import type { SentRequest } from "./SentRequest.ts";

/**
 * One request of a scenario with its response and the operation of the
 * route table it addressed, if any.
 */
export interface HttpExchange {
  /** What was sent. */
  readonly request: SentRequest;
  /** What came back. */
  readonly response: ReceivedResponse;
  /** The operation whose method and path template the request matched. */
  readonly operation?: OperationDefinition;
}
