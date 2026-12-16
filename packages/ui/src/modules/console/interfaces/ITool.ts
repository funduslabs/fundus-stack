/** A tool that an MCP server of the example console offers. */
export interface ITool {
  /** Name of the tool. */
  readonly name: string;
  /** What the tool does. */
  readonly description: string;
  /** Whether the tool only reads or also changes data. */
  readonly access: "read" | "write";
  /** Number of calls in the last 30 days. */
  readonly calls: number;
  /** 95th percentile of the latency, in milliseconds. */
  readonly p95: number;
}
