import type { Server } from "node:http";

/** An HTTP server that serves the public keys of one application. */
export interface JwksServer {
  /** URL of the JWKS. */
  readonly url: string;
  /** The server, closed after the scenario. */
  readonly server: Server;
}
