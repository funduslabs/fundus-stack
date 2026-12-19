/**
 * What the reset of an operator's access removed.
 */
export interface IOperatorAccessReset {
  /** The id of the operator (`operatorIdOf`). */
  readonly operatorId: string;
  /** Ids of the deleted authenticator apps; their recovery codes went with them. */
  readonly deletedFactorIds: readonly string[];
  /** How many open sessions were revoked. */
  readonly revokedSessions: number;
}
