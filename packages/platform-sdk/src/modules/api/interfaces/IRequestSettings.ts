/** Options of one request. */
export interface IRequestSettings {
  /** Aborts the request, e.g. the `signal` TanStack Query passes to a query function. */
  readonly signal?: AbortSignal;
}
