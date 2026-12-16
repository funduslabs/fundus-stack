/** A server of a customer that services call through the way out. */
export interface TargetServer {
  /** Its base URL, at a private address of this machine. */
  readonly url: string;
  /** The requests it received, oldest first. */
  readonly requests: () => readonly TargetRequest[];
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
