/**
 * What {@link readRequestText} may be told.
 */
export interface IReadRequestTextArgs {
  /** Reads a copy, so that a later reader still gets the body; for a middleware before the handler. */
  readonly shouldKeepBody?: boolean;
}
