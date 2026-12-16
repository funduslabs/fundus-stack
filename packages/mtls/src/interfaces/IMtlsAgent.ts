import type { Agent } from "node:https";

/**
 * HTTPS agents of `node:https` that present the client certificate of an
 * identity and trust only its authority for the server.
 */
export interface IMtlsAgent {
  /** The agent of the current files: a new one after the files changed, for new connections. */
  readonly current: () => Agent;
  /** Closes every agent and its connections. */
  readonly close: () => void;
}
