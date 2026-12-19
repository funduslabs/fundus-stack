/** A user being deleted, with the address it had until now. */
export interface IFormerUser {
  readonly userId: string;
  readonly email: string;
}
