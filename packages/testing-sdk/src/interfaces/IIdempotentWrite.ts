/**
 * A relationship write made with an `Idempotency-Key`.
 */
export interface IIdempotentWrite {
  /** The body of the request, to tell a retry from a reuse of the key. */
  readonly fingerprint: string;
  /** The id of the `relationship-updates` resource it answers. */
  readonly id: string;
  /** The ZedToken of the finished write; absent while it runs. */
  readonly zedToken?: string;
}
