/** A browser event that was delivered on the bus of the test platform. */
export interface ITestPublishedEvent {
  /** The slug of the module that published it, `platform` for the host. */
  readonly publisher: string;
  /** The id of the event, `handoff.opened`. */
  readonly event: string;
  /** The payload. */
  readonly payload: unknown;
}
