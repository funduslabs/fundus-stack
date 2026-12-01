/**
 * The recovery codes of one authenticator app, counted.
 */
export interface RecoveryCodeSet {
  /** The authenticator app; also the id of the `recovery-code-sets` resource. */
  readonly factorId: string;
  /** Codes not used yet. */
  readonly remaining: number;
  /** When the codes were generated. */
  readonly createdAt: Date;
}
