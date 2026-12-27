import type { IReceivedResponse } from "@fundusstack/testing-sdk/steps";

/**
 * An event stream (`GET /events`) a scenario opened.
 */
export interface EventStream {
  /** Status and headers; the body only when the stream was refused. */
  readonly response: IReceivedResponse;
  /** The events received so far, parsed from their `data:` lines, oldest first. */
  readonly events: () => readonly Readonly<Record<string, unknown>>[];
  /** Whether the service ended the stream. */
  readonly ended: () => boolean;
  /** Closes the connection. */
  readonly close: () => void;
}
