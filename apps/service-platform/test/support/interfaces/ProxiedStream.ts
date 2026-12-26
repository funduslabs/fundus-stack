import type { IReceivedResponse } from "@fundusstack/testing-sdk/steps";

/**
 * A streamed answer a scenario read through the proxy.
 */
export interface ProxiedStream {
  /** Status, headers and the text received until the stream ended or broke off; absent when the client closed the connection before any. */
  readonly response?: IReceivedResponse;
  /** Whether the stream ended properly; `false` when the connection was closed before its end. */
  readonly complete: boolean;
}
