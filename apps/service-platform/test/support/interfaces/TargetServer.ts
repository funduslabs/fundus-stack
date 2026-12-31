import type { TestServer } from "./TestServer.ts";

/** A server of a customer that services call through the way out. */
export interface TargetServer {
  /** Its name and its container. */
  readonly server: TestServer;
  /** Its base URL, its name on the run's network. */
  readonly url: string;
  /** The requests it received, oldest first. */
  readonly requests: () => Promise<readonly TargetRequest[]>;
  /** Stops it. */
  readonly close: () => Promise<void>;
}

/** One request a `TargetServer` received. */
export interface TargetRequest {
  /** The path with the query. */
  readonly path: string;
  /** The headers by lower-case name. */
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
  /** The common name of the client certificate, `""` without one. */
  readonly clientName: string;
}
