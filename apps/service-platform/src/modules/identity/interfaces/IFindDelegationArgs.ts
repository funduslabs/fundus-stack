/**
 * The delegation of one user to one service.
 */
export interface IFindDelegationArgs {
  /** The user who delegates. */
  readonly userId: string;
  /** Slug of the service. */
  readonly service: string;
}
