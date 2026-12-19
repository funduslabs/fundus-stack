/** The ports this process claimed for its servers, and the one it tries next. */
export interface IClaimedPorts {
  /** The ports claimed, released when the process exits. */
  readonly claimed: Set<number>;
  /** The port tried next. */
  next: number;
}
