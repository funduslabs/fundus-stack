/** A running static server. */
export interface IStaticServer {
  /** The address it listens on, `https:` with TLS, e.g. `https://127.0.0.1:8080`. */
  readonly url: string;
  /** Stops taking connections and resolves once the open ones are closed. */
  readonly close: () => Promise<void>;
}
