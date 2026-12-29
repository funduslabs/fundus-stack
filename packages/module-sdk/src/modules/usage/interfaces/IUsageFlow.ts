/** One flow of a form or dialog, as `useUsageFlow` returns it. It does nothing while the flow is not open. */
export interface IUsageFlow {
  /**
   * Wraps the function that sends the change: when it resolves the flow
   * succeeded, when it rejects the flow failed with the code of the error.
   */
  readonly track: <TArgs extends unknown[], TResult>(
    send: (...args: TArgs) => Promise<TResult>,
  ) => (...args: TArgs) => Promise<TResult>;
  /** Reports that the check of the form refused, or the error of a refusal. The flow goes on. */
  readonly fail: (error?: unknown) => void;
  /** Ends the flow as succeeded, where `track` does not fit. */
  readonly succeed: () => void;
}
