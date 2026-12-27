import type { IServerStatus } from "./IServerStatus.ts";

/** An MCP server that the example console's gateway connects agents to. */
export interface IMcpServer {
  /** ID of the server. */
  readonly id: string;
  /** Name of the server. */
  readonly name: string;
  /** Health of the server. */
  readonly status: IServerStatus;
  /** Number of tools the server offers. */
  readonly tools: number;
  /** Number of tool calls today. */
  readonly calls: number;
  /** Name of the member who owns the server. */
  readonly owner: string;
  /** How long ago the gateway last reached the server. */
  readonly lastSeen: string;
  /** Endpoint URL of the server. */
  readonly url: string;
}
