import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";

/**
 * A request that was sent but for the last byte of its body.
 */
export interface HeldRequest {
  /** Sends the rest. */
  readonly release: () => void;
  /** The exchange, or why the connection ended. */
  readonly answer: Promise<PromiseSettledResult<IHttpExchange>>;
}
