import type { Agent } from "node:https";
import type { IMtlsFetch } from "@fundusstack/server-sdk/mtls";

/**
 * How the gateway reaches the services of the installation: over mutual
 * TLS with its certificate of the internal authority when `gateway.tls` is
 * set, else as the address says.
 */
export interface IInternalTransport {
  /** Whether every connection is mutual TLS; a plain `http:` address is then refused. */
  readonly isMutual: boolean;
  /** The agent of `node:https` for a request to a service; `undefined` without `gateway.tls`. */
  readonly agent: () => Agent | undefined;
  /** A `fetch` to a service of the installation. */
  readonly fetch: IMtlsFetch["fetch"];
}
