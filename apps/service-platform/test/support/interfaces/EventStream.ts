import type { ReceivedResponse } from "./ReceivedResponse.ts";

/**
 * An event stream (`GET /events`) a scenario opened.
 */
export interface EventStream {
  /** Status and headers; the body only when the stream was refused. */
  readonly response: ReceivedResponse;
  /** The events received so far, parsed from their `data:` lines, oldest first. */
  readonly events: () => readonly Readonly<Record<string, unknown>>[];
  /** Closes the connection. */
  readonly close: () => void;
}
