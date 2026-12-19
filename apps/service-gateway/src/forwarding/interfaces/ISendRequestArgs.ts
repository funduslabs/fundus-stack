import type { Agent } from "node:https";
import type { IInternalTransport } from "../../transport/interfaces/IInternalTransport.ts";

/** What `sendRequest` sends, and how. */
export interface ISendRequestArgs {
  /** How the service is reached: over mutual TLS with `gateway.tls`, which refuses a plain `http:` base. */
  readonly transport: IInternalTransport;
  /** The agent of a server of a tenant, with the tenant's client certificate, instead of the transport's. */
  readonly agent?: Agent;
  /** Base address of the service: origin and the path it is served below. */
  readonly base: URL;
  /** Path and query below the base. */
  readonly path: string;
  /** The HTTP method to send. */
  readonly method: string;
  /** The headers to send, already without the hop-by-hop and withheld ones. */
  readonly headers: Readonly<Record<string, string>>;
  /** The body, or `null` without one. */
  readonly body: ReadableStream<Uint8Array> | null;
  /** Aborts the request. */
  readonly signal: AbortSignal;
}
