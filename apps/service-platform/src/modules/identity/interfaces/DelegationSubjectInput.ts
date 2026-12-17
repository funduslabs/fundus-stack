/**
 * The delegation of one user to one service.
 */
export interface DelegationSubjectInput {
  /** The user who delegates. */
  readonly userId: string;
  /** Slug of the service. */
  readonly service: string;
}
