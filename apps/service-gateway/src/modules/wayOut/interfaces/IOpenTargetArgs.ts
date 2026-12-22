import type { Agent } from "node:https";
import type { LookupFunction } from "node:net";

/** The arguments of `openTarget`. */
export interface IOpenTargetArgs {
  /** The URL to call. */
  readonly url: URL;
  /** The method. */
  readonly method: string;
  /** The headers for the target. */
  readonly headers: Record<string, string>;
  /** The body, or `null` without one. */
  readonly body: ReadableStream<Uint8Array> | null;
  /** The lookup of the address guard, which checks the address that is dialled. */
  readonly lookup: LookupFunction;
  /** The agent with the tenant's client certificate, only for `https:`. */
  readonly agent: Agent | undefined;
  /** The authority (PEM) the server's certificate is checked against, which the agent trusts too; the public ones when absent. */
  readonly authority?: string;
  /** How long the call may stand still before the answer begins, in milliseconds. */
  readonly timeoutMs: number;
  /** Aborted when the service goes away. */
  readonly signal: AbortSignal;
}
