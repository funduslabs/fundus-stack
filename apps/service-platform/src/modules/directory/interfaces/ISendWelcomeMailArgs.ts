/**
 * The welcome mail of a user an admin created.
 */
export interface ISendWelcomeMailArgs {
  /** Address of the new user. */
  readonly to: string;
  /** Name of the organization. */
  readonly organizationName: string;
  /** Host of the organization's origin, for the sign-in link. */
  readonly host: string;
}
