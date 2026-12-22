/**
 * The body of an error answer of SpiceDB's HTTP API, as far as it is read
 * (a gRPC status with `google.rpc.ErrorInfo` details).
 */
export interface ISpiceDbErrorAnswer {
  /** The details of the status. */
  readonly details?: readonly {
    /** Why the call was refused, e.g. `ERROR_REASON_SCHEMA_TYPE_ERROR`. */
    readonly reason?: string;
    /** What the reason is about, e.g. the operation, the definition and the relation. */
    readonly metadata?: Readonly<Record<string, string>>;
  }[];
}
