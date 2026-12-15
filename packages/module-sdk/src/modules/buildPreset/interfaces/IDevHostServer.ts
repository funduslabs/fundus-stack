/** The running development host. */
export interface IDevHostServer {
  /** The port it listens on. */
  readonly port: number;
  /** Stops it. */
  readonly close: () => Promise<void>;
}
