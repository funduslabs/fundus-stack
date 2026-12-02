import type { AgentOptions } from "node:http";

/** Input of `AddressGuard.createAgent`: the agent options, without `lookup`, and the protocol it serves. */
export interface CheckedAgentInput extends Omit<AgentOptions, "lookup"> {
  /** `https:` for an `https.Agent`, `http:` for an `http.Agent`. */
  readonly protocol: "http:" | "https:";
}
