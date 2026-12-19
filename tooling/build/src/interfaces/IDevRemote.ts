/** The dev server of a remote and the path prefix the host proxies to it. */
export interface IDevRemote {
  /** The path prefix the host forwards, `/_modules/<slug>/`. */
  readonly prefix: string;
  /** The origin of the remote's dev server, e.g. `http://localhost:3001`. */
  readonly target: string;
}
