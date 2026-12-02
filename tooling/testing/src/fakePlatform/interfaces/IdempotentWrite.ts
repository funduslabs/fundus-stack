/**
 * A relationship write made with an `Idempotency-Key`.
 */
export interface IdempotentWrite {
  /** The body of the request, to tell a retry from a reuse of the key. */
  readonly fingerprint: string;
  /** The ZedToken of the finished write; absent while it runs. */
  zedToken?: string;
}
