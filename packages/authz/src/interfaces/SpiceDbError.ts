/**
 * An error answer of SpiceDB's HTTP API, with its HTTP status (`400` for
 * an invalid argument such as an unknown definition or permission).
 */
export interface SpiceDbError extends Error {
  /** HTTP status of SpiceDB's answer. */
  readonly spiceDbStatus: number;
}
