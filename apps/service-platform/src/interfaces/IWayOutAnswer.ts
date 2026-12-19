/**
 * The answer of a URL through the way out, read whole (`fetchThroughWayOut`).
 */
export interface IWayOutAnswer {
  /** The HTTP status. */
  readonly status: number;
  /** The `Content-Type`, `""` without one. */
  readonly contentType: string;
  /** The body as UTF-8 text. */
  readonly body: string;
}
