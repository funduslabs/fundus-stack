/** A request the steps sent to the service and its answer. */
export interface IExchange {
  /** Method and path. */
  readonly request: string;
  /** The status of the answer. */
  readonly status: number;
  /** The headers of the answer. */
  readonly headers: Headers;
  /** The body of the answer, parsed as JSON, or `undefined` for an empty or non-JSON body. */
  readonly body: unknown;
}
