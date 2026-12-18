import type { H3Event } from "h3";
import type { IIdempotencyStore } from "./IIdempotencyStore.ts";

/**
 * What {@link runIdempotentRequest} needs from the service.
 */
export interface IRunIdempotentRequestArgs {
  /** Who a key belongs to, e.g. tenant and principal; keys of different scopes never meet. */
  readonly scopeOf: (event: H3Event) => string;
  /** How long a stored response is kept, in milliseconds. */
  readonly retentionOf: (event: H3Event) => number;
  /** Where the responses are kept; every replica must share it. */
  readonly storeOf: (event: H3Event) => IIdempotencyStore;
  /**
   * `response` (default) replays the stored response. `conflict` stores
   * no response, for answers that carry credentials or secrets shown once:
   * a retry is `409` `conflict`, and the client reads the current state.
   */
  readonly replay?: "response" | "conflict";
}
