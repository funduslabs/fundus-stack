import type { IncomingMessage } from "node:http";

/**
 * A finished response of `node:http` and its body.
 */
export interface IncomingResponseInput {
  /** The response. */
  readonly incoming: IncomingMessage;
  /** The whole body as text. */
  readonly body: string;
}
