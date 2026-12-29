/** One pass through a flow, from its start to its end. */
export interface IUsageFlowRun {
  /** Sends the change and reports how it went. */
  readonly send: <TResult>(request: () => Promise<TResult>) => Promise<TResult>;
  /** Reports a refusal. */
  readonly fail: (error?: unknown) => void;
  /** Ends it as succeeded. */
  readonly succeed: () => void;
  /** The person left: it is cancelled, or waits for the answer of a change that was sent. */
  readonly leave: () => void;
}
