/**
 * One delegation of a user, by id.
 */
export interface DelegationIdInput {
  /** The user who delegated; another user's delegation is not found. */
  readonly userId: string;
  /** Id of the delegation. */
  readonly delegationId: string;
}
