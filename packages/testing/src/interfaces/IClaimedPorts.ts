/** The ports this process claimed for its servers, and which one it tries next. */
export interface IClaimedPorts {
  /** The ports claimed, released when the process exits. */
  readonly claimed: Set<number>;
  /** The port to try next; each call moves on to the following one, wrapping around at the last. */
  readonly nextPort: () => number;
}
