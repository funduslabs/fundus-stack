/** A user being deleted, with the address it had until now. */
export interface IFormerUser {
  /** The id of the deleted user. */
  readonly userId: string;
  /** The address the user had, to also match sign-ins started while it could not sign in. */
  readonly email: string;
}
