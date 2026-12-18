/**
 * The parts of a `WWW-Authenticate: Bearer …` challenge the client uses
 * (RFC 9728 §5.1, RFC 6750 §3).
 */
export interface IBearerChallenge {
  /** URL of the resource's Protected Resource Metadata. */
  readonly resourceMetadata?: string;
  /** Scopes the resource asks for. */
  readonly scopes?: readonly string[];
}
