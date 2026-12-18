/** The dev server of a remote and the path prefix the host proxies to it. */
export interface IDevRemote {
  readonly prefix: string;
  readonly target: string;
}
