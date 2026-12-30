/** An invitation as submitted. */
export interface IUserInvitation {
  /** The address to invite. */
  readonly email: string;
  /** The teams the person joins when they accept. */
  readonly teamIds: readonly string[];
  /** The roles the person gets when they accept. */
  readonly roleIds: readonly string[];
}
