/**
 * A permission on a user of the organization (`user#<name>` in SpiceDB).
 */
export interface IReadPermittedUserArgs {
  /** The user. */
  readonly userId: string;
  /** `view`, `view_credentials` or `manage_credentials`: the user itself holds all three. */
  readonly permission: "view" | "view_credentials" | "manage_credentials";
}
